import type { NewsRating, ValidationInfo } from '../../types/article';

const TOP_SOURCES = [
  '新华社', '人民日报', '央视', '中国政府网', '国家卫健委', '国家疾控', '国家药监',
  'reuters', 'associated press', 'ap news', 'bbc', 'who', 'nih', 'fda',
];

const INDUSTRY_SOURCES = [
  '36氪', '钛媒体', '虎嗅', '机器之心', '量子位', '新智元', '极客公园',
  'techcrunch', 'the verge', 'wired', 'mit technology review', 'nature', 'science',
  '丁香园', '健康界', '医学界', '动脉网', 'stat news',
];

const SOCIAL_SOURCES = ['微信公众号', '小红书', '抖音', 'reddit', 'hacker news', 'dev.to'];

function normalize(text: string): string {
  return text.toLowerCase();
}

export function stableHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function estimateEngagement(seed: string, scale = 1): { readCount: number; likeCount: number } {
  const hash = stableHash(seed);
  const readCount = Math.max(0, Math.round(((hash % 9000) + 500) * scale));
  const likeCount = Math.max(0, Math.round(readCount / 28));
  return { readCount, likeCount };
}

export function classifyDeterministicRating(title: string, source: string, hotCount = 0): NewsRating {
  const t = normalize(title);
  const s = normalize(source);
  const breaking = ['breaking', 'urgent', 'exclusive', '突发', '紧急', '重大', '重磅', '独家'];
  if (hotCount >= 1000000 || breaking.some(k => t.includes(k))) return 'S';
  if (hotCount >= 100000 || TOP_SOURCES.some(src => s.includes(normalize(src)))) return 'A';
  if (hotCount >= 10000 || INDUSTRY_SOURCES.some(src => s.includes(normalize(src)))) return 'B';
  return 'C';
}

export function buildValidationInfo(params: {
  title: string;
  source: string;
  sources?: string[];
  url?: string;
  isFallback?: boolean;
  isSocial?: boolean;
  issues?: string[];
}): ValidationInfo {
  const sourceText = normalize(params.source);
  const sources = params.sources?.filter(Boolean).length ? params.sources!.filter(Boolean) : [params.source];
  const isTop = TOP_SOURCES.some(src => sourceText.includes(normalize(src)));
  const isIndustry = INDUSTRY_SOURCES.some(src => sourceText.includes(normalize(src)));
  const isSocial = params.isSocial || SOCIAL_SOURCES.some(src => sourceText.includes(normalize(src)));
  const hasUrl = Boolean(params.url && /^https?:\/\//.test(params.url));
  const hasCrossSource = sources.length >= 2;

  let score = 45;
  if (hasUrl) score += 10;
  if (isTop) score += 25;
  else if (isIndustry) score += 18;
  else if (isSocial) score += 5;
  if (hasCrossSource) score += 15;
  if (params.isFallback) score -= 25;
  score = Math.max(20, Math.min(95, score));

  const issues = [...(params.issues || [])];
  if (!hasCrossSource) issues.push('单一来源，尚未完成交叉验证');
  if (params.isFallback) issues.push('兜底内容，仅用于数据源失败时占位');
  if (isSocial) issues.push('社交/社区来源，建议结合原文和权威媒体核验');

  const status: ValidationInfo['status'] =
    params.isFallback ? 'warning' :
    score >= 85 && hasCrossSource ? 'verified' :
    score >= 60 ? 'pending' :
    'warning';

  return {
    score,
    status,
    sources,
    checks: [
      {
        id: 'source-verification',
        name: '来源验证',
        passed: isTop || isIndustry || hasUrl,
        score: Math.min(30, Math.round(score * 0.3)),
        maxScore: 30,
      },
      {
        id: 'cross-source',
        name: '交叉验证',
        passed: hasCrossSource,
        score: hasCrossSource ? 25 : 8,
        maxScore: 25,
      },
    ],
    issues: issues.map((message, index) => ({
      id: `quality-${stableHash(`${params.title}-${message}`)}-${index}`,
      type: 'warning',
      message,
      severity: params.isFallback ? 3 : 2,
    })),
    lastCheckedAt: new Date(),
  };
}
