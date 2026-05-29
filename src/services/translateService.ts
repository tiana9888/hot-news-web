/**
 * 翻译服务
 * 使用 MyMemory 免费翻译 API（无需 API Key，日限 5000 字符）
 * 备用：Microsoft Translator 免费层（需配置 VITE_MS_TRANSLATE_KEY）
 *
 * 策略：
 *  1. 检测文本是否包含足够的英文内容（快速启发式判断）
 *  2. 批量翻译，内部限速，避免打爆免费配额
 *  3. 结果缓存，相同文本不重复翻译
 */

// ─────────────────────────────────────────────
// localStorage 持久化缓存
// ─────────────────────────────────────────────
const CACHE_KEY = 'hot-news-translation-cache';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7天过期

interface CacheEntry {
  value: string;
  timestamp: number;
}

function loadCacheFromStorage(): Map<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return new Map();
    const data: Record<string, CacheEntry> = JSON.parse(raw);
    const now = Date.now();
    const map = new Map<string, string>();
    for (const [key, entry] of Object.entries(data)) {
      if (now - entry.timestamp < CACHE_TTL_MS) {
        map.set(key, entry.value);
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

function saveCacheToStorage(cache: Map<string, string>) {
  try {
    const data: Record<string, CacheEntry> = {};
    cache.forEach((value, key) => {
      data[key] = { value, timestamp: Date.now() };
    });
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // localStorage 满了或不可用，静默失败
  }
}

// 启动时从 localStorage 恢复缓存
const TRANSLATION_CACHE = loadCacheFromStorage();
const TRANSLATE_QUEUE: Array<{ text: string; resolve: (v: string) => void }> = [];
let IS_PROCESSING = false;
let _pendingSave = false;

// 节流写入：避免高频写 localStorage
function scheduleCacheSave() {
  if (_pendingSave) return;
  _pendingSave = true;
  requestIdleCallback(() => {
    saveCacheToStorage(TRANSLATION_CACHE);
    _pendingSave = false;
  });
}

// ─────────────────────────────────────────────
// 语言检测：判断文本是否"主要是英文"
// ─────────────────────────────────────────────
export function isEnglishText(text: string): boolean {
  if (!text || text.trim().length < 5) return false;
  // 计算 ASCII 字母占比
  const letters = (text.match(/[a-zA-Z]/g) || []).length;
  const total = text.replace(/\s/g, '').length;
  // 英文字母占比 > 50% 且中文字符 < 10% 视为英文
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  return total > 0 && letters / total > 0.5 && chineseChars / total < 0.1;
}

// ─────────────────────────────────────────────
// 单条翻译（MyMemory API）
// ─────────────────────────────────────────────
async function translateViaMyMemory(text: string): Promise<string> {
  if (!text || !text.trim()) return text;

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=en|zh`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = await res.json();
  const translated: string = data?.responseData?.translatedText || '';
  if (!translated || translated.toLowerCase().includes('please enter a valid')) {
    throw new Error('MyMemory invalid response');
  }
  return translated;
}

// ─────────────────────────────────────────────
// 备用：LibreTranslate 公共实例
// ─────────────────────────────────────────────
async function translateViaLibre(text: string): Promise<string> {
  const res = await fetch('https://libretranslate.de/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text.slice(0, 500), source: 'en', target: 'zh', format: 'text' }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`LibreTranslate HTTP ${res.status}`);
  const data = await res.json();
  return data?.translatedText || text;
}

// ─────────────────────────────────────────────
// 主翻译入口（带缓存 + 双重回退）
// ─────────────────────────────────────────────
export async function translateToZh(text: string): Promise<string> {
  if (!text || !text.trim()) return text;

  // 命中缓存
  if (TRANSLATION_CACHE.has(text)) return TRANSLATION_CACHE.get(text)!;

  // 如果不是英文，直接返回原文
  if (!isEnglishText(text)) return text;

  try {
    const result = await translateViaMyMemory(text);
    TRANSLATION_CACHE.set(text, result);
    scheduleCacheSave();
    return result;
  } catch {
    try {
      const result = await translateViaLibre(text);
      TRANSLATION_CACHE.set(text, result);
      scheduleCacheSave();
      return result;
    } catch {
      // 翻译失败保留原文，加 [EN] 标识
      const fallback = `[EN] ${text}`;
      TRANSLATION_CACHE.set(text, fallback);
      scheduleCacheSave();
      return fallback;
    }
  }
}

// ─────────────────────────────────────────────
// 限速队列处理器（每200ms消费一条）
// 避免高频并发打爆免费 API
// ─────────────────────────────────────────────
async function processQueue() {
  if (IS_PROCESSING || TRANSLATE_QUEUE.length === 0) return;
  IS_PROCESSING = true;

  while (TRANSLATE_QUEUE.length > 0) {
    const item = TRANSLATE_QUEUE.shift()!;
    const result = await translateToZh(item.text);
    item.resolve(result);
    // 每条请求间隔 220ms，避免 429
    await new Promise(r => setTimeout(r, 220));
  }

  IS_PROCESSING = false;
}

// 排队翻译（适合批量场景）
export function enqueueTranslation(text: string): Promise<string> {
  if (!isEnglishText(text)) return Promise.resolve(text);
  if (TRANSLATION_CACHE.has(text)) return Promise.resolve(TRANSLATION_CACHE.get(text)!);

  return new Promise(resolve => {
    TRANSLATE_QUEUE.push({ text, resolve });
    processQueue();
  });
}

// ─────────────────────────────────────────────
// 批量翻译文章列表（只翻译英文条目的 title + subtitle）
// 返回翻译后的新数组，不修改原对象
// ─────────────────────────────────────────────
import type { Article } from '../../types/article';

export async function translateArticles(articles: Article[]): Promise<Article[]> {
  const englishArticles = articles.filter(a => isEnglishText(a.title));

  if (englishArticles.length === 0) return articles;

  // 为每篇英文文章安排翻译（title + subtitle）
  const translateTasks = englishArticles.map(async article => {
    const [translatedTitle, translatedSubtitle] = await Promise.all([
      enqueueTranslation(article.title),
      article.subtitle ? enqueueTranslation(article.subtitle) : Promise.resolve(''),
    ]);

    return {
      id: article.id,
      translatedTitle,
      translatedSubtitle,
      originalTitle: article.title,
    };
  });

  const translations = await Promise.all(translateTasks);
  const translationMap = new Map(translations.map(t => [t.id, t]));

  return articles.map(article => {
    const t = translationMap.get(article.id);
    if (!t) return article;
    return {
      ...article,
      title: t.translatedTitle || article.title,
      subtitle: t.translatedSubtitle || article.subtitle,
      // 保留原文作为 source 标注
      source: article.source,
      // 原标题记录在 tags 中便于溯源
      tags: [...(article.tags || []), `原文: ${t.originalTitle.slice(0, 20)}...`].slice(0, 5),
    };
  });
}
