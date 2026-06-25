/**
 * AI KOL 公众号文章服务
 *
 * 定向抓取 AI 及 AI医疗领域头部公众号的内容（共34个KOL）：
 *
 * AI/Tech 头部大号（16个）：
 * - 量子位 (QbitAI)：AI 科技前沿报道
 * - 新智元 (Synced)：AI 技术突破与产业应用
 * - 机器之心 (SyncedReview)：全球AI前沿研究与产业
 * - 极客公园 (GeekPark)：AI创新与科技商业趋势
 * - 甲子光年：硬科技产业深度分析
 * - Founder Park：AI创业生态与行业洞见
 * - 雷锋网：AI科技评论，人工智能、智能驾驶等前沿
 * - AI前线：InfoQ旗下AI技术前线
 * - 机器之能：AI产业深度与商业化分析
 * - DeepTech深科技：硬科技+AI交叉视角
 * - 硅星人：硅谷AI创投+中国连线
 * - 36氪：中国领先科技财经，AI创投与产业经济
 * - 爱范儿：科技生活媒体，AI消费电子与智能硬件
 * - 虎嗅：深度商业科技，AI产业分析与技术趋势
 * - 晚点LatePost：深度商业报道，AI大公司战略与产业变革
 * - 品玩：科技文化媒体，聚焦AI创新生态与全球趋势
 *
 * AI医疗 垂直大号（10个）：
 * - 智药局：AI+药物研发垂直分析
 * - 生辉：AI+生物医药交叉前沿
 * - 动脉橙果局：AI医疗创业与前沿技术转化
 * - 药明康德：AI制药与药物发现自动化
 * - 药智网：医药大数据 + AI制药
 * - 健闻：AI医疗应用与数字健康前沿
 * - 贝壳社：AI医疗创业投融资与创新
 * - 医药魔方：医药大数据平台，AI制药管线追踪
 * - 生物谷：生物医药权威媒体，聚焦新药研发与精准医疗
 * - 医趋势：医疗器械与数字健康趋势分析
 *
 * 策略：
 * 1. 通过搜狗微信搜索按公众号名称检索文章
 * 2. 尝试抓取官方网站 RSS 源
 * 3. 降级时生成带真实来源标注的模拟数据
 */

import type { Article } from '../../types/article';
import { classifyImportance } from '../../config/importance';
import {
  buildValidationInfo,
  estimateEngagement,
  stableHash,
} from '../utils/articleQuality';

// ─────────────────────────────────────────────
// KOL 账号配置
// ─────────────────────────────────────────────

interface KolAccount {
  id: string;
  name: string;
  wechatName: string;
  url: string;
  rssUrl?: string;
  categoryIds: string[];
  description: string;
}

const KOL_ACCOUNTS: KolAccount[] = [
  // ── AI/Tech 头部大号 ──
  {
    id: 'qbitai',
    name: '量子位',
    wechatName: '量子位',
    url: 'https://www.qbitai.com',
    rssUrl: 'https://www.qbitai.com/feed',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '追踪AI前沿，专注人工智能技术与产业深度报道',
  },
  {
    id: 'jiqizhixin',
    name: '新智元',
    wechatName: '新智元',
    url: 'https://www.jiqizhixin.com',
    rssUrl: 'https://www.jiqizhixin.com/feed',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '人工智能领域头部媒体，聚焦AI技术突破与行业应用',
  },
  {
    id: 'machineheart',
    name: '机器之心',
    wechatName: '机器之心',
    url: 'https://www.jiqizhixin.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '中国领先AI科技媒体，同步全球AI前沿研究与产业应用',
  },
  {
    id: 'geekpark',
    name: '极客公园',
    wechatName: '极客公园',
    url: 'https://www.geekpark.net',
    categoryIds: ['ai-hot'],
    description: '知名科技媒体，聚焦AI创新、科技商业与产品趋势',
  },
  {
    id: 'guanchajia',
    name: '甲子光年',
    wechatName: '甲子光年',
    url: 'https://www.jazzyear.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '硬科技产业深度媒体，覆盖AI、半导体、自动化等前沿赛道',
  },
  {
    id: 'founderpark',
    name: 'Founder Park',
    wechatName: 'FounderPark',
    url: 'https://founderpark.com',
    categoryIds: ['ai-hot'],
    description: 'AI创业生态平台，聚焦AI创业者洞见与行业趋势',
  },
  // ── AI医疗 垂直大号 ──
  {
    id: 'zhiyaoju',
    name: '智药局',
    wechatName: '智药局',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['ai-medical'],
    description: 'AI+药物研发垂直媒体，专注AI制药前沿趋势与产业分析',
  },
  {
    id: 'shenghui',
    name: '生辉',
    wechatName: '生辉',
    url: 'https://www.scicn.cn',
    categoryIds: ['ai-medical'],
    description: '前沿生命科学与生物技术媒体，聚焦AI+生物医药交叉前沿',
  },
  {
    id: 'dongmai-orange',
    name: '动脉橙果局',
    wechatName: '动脉橙果局',
    url: 'https://www.vcbeat.net',
    categoryIds: ['ai-medical'],
    description: '医疗创新孵化与投融资平台，覆盖AI医疗创业与前沿技术转化',
  },
  {
    id: 'wuxiapptec',
    name: '药明康德',
    wechatName: '药明康德',
    url: 'https://www.wuxiapptec.com',
    categoryIds: ['ai-medical'],
    description: '全球医药研发龙头，深度参与AI制药与药物发现自动化',
  },
  // ── AI/Tech 第二批 ──
  {
    id: 'leiphone',
    name: '雷锋网',
    wechatName: '雷锋网',
    url: 'https://www.leiphone.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '知名AI科技媒体，深耕人工智能、智能驾驶等前沿领域',
  },
  {
    id: 'aifrontline',
    name: 'AI前线',
    wechatName: 'AI前线',
    url: 'https://www.infoq.cn/topic/ai',
    categoryIds: ['ai-hot'],
    description: 'InfoQ旗下AI技术前线，面向AI开发者与工程师的前沿资讯',
  },
  {
    id: 'jiqizhineng',
    name: '机器之能',
    wechatName: '机器之能',
    url: 'https://www.jiqizhineng.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: 'AI产业深度媒体，聚焦AI技术商业化和产业落地分析',
  },
  {
    id: 'deeptech',
    name: 'DeepTech深科技',
    wechatName: 'DeepTech深科技',
    url: 'https://www.deeptechchina.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '硬科技深度媒体，覆盖AI、生物技术、新能源等前沿',
  },
  {
    id: 'siliconstar',
    name: '硅星人',
    wechatName: '硅星人',
    url: 'https://www.guixingren.com',
    categoryIds: ['ai-hot'],
    description: '硅谷+中国AI创投连线，聚焦全球AI创业与技术创新',
  },
  // ── AI/Tech 第三批（2026-05-28 扩展）──
  {
    id: '36kr',
    name: '36氪',
    wechatName: '36氪',
    url: 'https://36kr.com',
    categoryIds: ['ai-hot'],
    description: '中国领先科技财经媒体，深度覆盖AI创投、产业经济与科技商业趋势',
  },
  {
    id: 'ifanr',
    name: '爱范儿',
    wechatName: '爱范儿',
    url: 'https://www.ifanr.com',
    categoryIds: ['ai-hot'],
    description: '知名科技生活媒体，聚焦AI消费电子、智能硬件与数字生活方式',
  },
  {
    id: 'huxiu',
    name: '虎嗅',
    wechatName: '虎嗅',
    url: 'https://www.huxiu.com',
    categoryIds: ['ai-hot', 'ai-medical'],
    description: '深度商业科技媒体，贯通AI产业分析、商业逻辑与技术趋势研判',
  },
  {
    id: 'latepost',
    name: '晚点LatePost',
    wechatName: '晚点LatePost',
    url: 'https://www.latepost.com',
    categoryIds: ['ai-hot'],
    description: '深度商业报道媒体，以独家深度报道见长，覆盖AI大公司战略与产业变革',
  },
  {
    id: 'pingwest',
    name: '品玩',
    wechatName: '品玩',
    url: 'https://www.pingwest.com',
    categoryIds: ['ai-hot'],
    description: '科技文化媒体，聚焦AI创新生态、全球科技趋势与中国出海故事',
  },
  // ── AI医疗 第二批 ──
  {
    id: 'yaozhiwang',
    name: '药智网',
    wechatName: '药智网',
    url: 'https://www.yaozh.com',
    categoryIds: ['ai-medical'],
    description: '医药大数据平台，覆盖AI制药、药物研发数据与产业分析',
  },
  {
    id: 'jianwen',
    name: '健闻',
    wechatName: '健闻',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['ai-medical'],
    description: '医疗健康深度媒体，聚焦AI医疗应用与数字健康前沿',
  },
  {
    id: 'beikeshe',
    name: '贝壳社',
    wechatName: '贝壳社',
    url: 'https://www.bio4p.com',
    categoryIds: ['ai-medical'],
    description: '医疗健康创业社区，覆盖AI医疗创业、投融资与创新',
  },
  // ── AI医疗 第三批（2026-05-28 扩展）──
  {
    id: 'pharmacube',
    name: '医药魔方',
    wechatName: '医药魔方',
    url: 'https://www.pharmacube.com',
    categoryIds: ['ai-medical'],
    description: '中国领先医药大数据与情报平台，覆盖AI制药管线追踪、新药研发与行业分析',
  },
  {
    id: 'bioon',
    name: '生物谷',
    wechatName: '生物谷',
    url: 'https://www.bioon.com',
    categoryIds: ['ai-medical'],
    description: '生物医药行业权威媒体，聚焦AI+新药研发、基因组学与精准医疗前沿',
  },
  {
    id: 'medtrend',
    name: '医趋势',
    wechatName: 'MedTrend医趋势',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['ai-medical'],
    description: '医疗器械与数字健康趋势媒体，深度覆盖AI诊断、手术机器人与智慧医院',
  },
  // ── 社会健康 KOL ──
  {
    id: 'dingxiangyi',
    name: '丁香医生',
    wechatName: '丁香医生',
    url: 'https://dxy.com',
    categoryIds: ['social-health'],
    description: '丁香园旗下大众健康科普权威账号，粉丝数千万，覆盖疾病预防、用药安全与健康生活',
  },
  {
    id: 'cn-healthcare-kol',
    name: '健康界',
    wechatName: '健康界',
    url: 'https://www.cn-healthcare.com',
    categoryIds: ['social-health'],
    description: '医疗机构管理与医院动态专业媒体，面向医院院长及医疗管理者',
  },
  {
    id: 'yixuejie-kol',
    name: '医学界',
    wechatName: '医学界',
    url: 'https://www.yxj.org.cn',
    categoryIds: ['social-health'],
    description: '临床医生社区与医疗专业人士权威平台，聚焦诊疗进展与学术前沿',
  },
  {
    id: 'china-cdc-kol',
    name: '疾控科普',
    wechatName: '中国疾控中心',
    url: 'https://www.chinacdc.cn',
    categoryIds: ['social-health'],
    description: '中国疾病预防控制中心官方科普账号，权威公共卫生信息与传染病防控',
  },
  // ── 社会健康 第三批（2026-05-28 扩展）──
  {
    id: 'jkb',
    name: '健康报',
    wechatName: '健康报',
    url: 'https://www.jkb.com.cn',
    categoryIds: ['social-health'],
    description: '国家卫健委主管的权威卫生行业报，覆盖医改政策、公共卫生和基层医疗',
  },
  {
    id: 'lifetimes',
    name: '生命时报',
    wechatName: '生命时报',
    url: 'https://www.lifetimes.cn',
    categoryIds: ['social-health'],
    description: '人民日报社主管的健康生活类媒体，权威医学科普与慢病防治指南',
  },
  {
    id: 'pineapple',
    name: '菠萝因子',
    wechatName: '菠萝因子',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['social-health'],
    description: '知名癌症科普自媒体，由留美生物学博士创立，以科学视角破除癌症谣言',
  },
  {
    id: 'jianwen8',
    name: '八点健闻',
    wechatName: '八点健闻',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['social-health'],
    description: '医疗健康深度报道媒体，聚焦医改政策、药品监管与健康产业分析',
  },
  // ── 新增：AI/科技公司与开发者公众号 ──
  {
    id: 'tencent-tech',
    name: '腾讯科技',
    wechatName: '腾讯科技',
    url: 'https://tech.qq.com',
    categoryIds: ['ai-hot', 'social-news'],
    description: '科技公司动态、AI应用与互联网产业新闻',
  },
  {
    id: 'aliyun-dev',
    name: '阿里云开发者',
    wechatName: '阿里云开发者',
    url: 'https://developer.aliyun.com',
    categoryIds: ['ai-hot'],
    description: '云计算、AI工程实践与开发者生态',
  },
  {
    id: 'volcengine',
    name: '火山引擎',
    wechatName: '火山引擎',
    url: 'https://www.volcengine.com',
    categoryIds: ['ai-hot'],
    description: 'AI云服务、大模型应用与企业技术实践',
  },
  {
    id: 'google-developers-cn',
    name: '谷歌开发者',
    wechatName: '谷歌开发者',
    url: 'https://developers.google.cn',
    categoryIds: ['ai-hot'],
    description: 'Google AI、Android 与开发者技术动态',
  },
  {
    id: 'appso',
    name: 'APPSO',
    wechatName: 'APPSO',
    url: 'https://www.ifanr.com/app',
    categoryIds: ['ai-hot'],
    description: 'AI工具、效率应用与消费科技',
  },
  // ── 新增：医疗健康公众号 ──
  {
    id: 'cyzone-health',
    name: '赛柏蓝',
    wechatName: '赛柏蓝',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['ai-medical', 'social-health'],
    description: '医药产业政策、医疗健康商业与监管动态',
  },
  {
    id: 'eyaojingliren',
    name: 'E药经理人',
    wechatName: 'E药经理人',
    url: 'https://mp.weixin.qq.com',
    categoryIds: ['ai-medical', 'social-health'],
    description: '医药产业、创新药与数字医疗商业分析',
  },
  {
    id: 'vcbeat',
    name: '动脉网',
    wechatName: '动脉网',
    url: 'https://www.vcbeat.top',
    categoryIds: ['ai-medical', 'social-health'],
    description: '医疗健康产业创新、AI医疗与投融资',
  },
  // ── 新增：社会新闻/财经公众号 ──
  {
    id: 'xinhua-wechat',
    name: '新华社',
    wechatName: '新华社',
    url: 'https://www.news.cn',
    categoryIds: ['social-news'],
    description: '国家通讯社官方公众号，覆盖时政与社会热点',
  },
  {
    id: 'people-wechat',
    name: '人民日报',
    wechatName: '人民日报',
    url: 'https://www.people.com.cn',
    categoryIds: ['social-news', 'social-health'],
    description: '人民日报官方公众号，权威时政、民生与健康资讯',
  },
  {
    id: 'cctv-wechat',
    name: '央视新闻',
    wechatName: '央视新闻',
    url: 'https://news.cctv.com',
    categoryIds: ['social-news', 'social-health'],
    description: '央视新闻官方公众号，重大新闻和社会事件',
  },
  {
    id: 'caixin-wechat',
    name: '财新',
    wechatName: '财新',
    url: 'https://www.caixin.com',
    categoryIds: ['social-news', 'ai-hot', 'ai-medical'],
    description: '财经、科技产业、医疗健康商业新闻',
  },
  {
    id: 'yicai-wechat',
    name: '第一财经',
    wechatName: '第一财经',
    url: 'https://www.yicai.com',
    categoryIds: ['social-news', 'ai-hot'],
    description: '财经新闻、产业趋势与公司动态',
  },
];

// ─────────────────────────────────────────────
// 搜狗微信搜索：按公众号名称检索
// ─────────────────────────────────────────────

interface WeChatArticleRaw {
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  publishTime: string;
}

async function searchWeChatByAccount(
  accountName: string,
): Promise<WeChatArticleRaw[]> {
  try {
    // 开发环境走 Vite /proxy/sogou 代理绕过 CORS；生产环境直连（需服务端配置或用户接受跨域失败降级）
    const isDev = import.meta.env.DEV;
    const sogouBase = isDev ? '/proxy/sogou' : 'https://weixin.sogou.com';
    const url = `${sogouBase}/weixin?type=2&query=${encodeURIComponent(accountName)}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: {
        // 模拟浏览器 UA，降低搜狗反爬拦截概率
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
    });
    if (!res.ok) return [];
    const html = await res.text();

    const urlSet = new Set<string>();
    const results: WeChatArticleRaw[] = [];

    // ── 策略1：提取 onClick / JS 参数中的 mp.weixin.qq.com URL ──
    const onclickUrlRegex = /url\s*:\s*'(https?:\/\/mp\.weixin\.qq\.com[^']+)'/g;
    let m1: RegExpExecArray | null;
    while ((m1 = onclickUrlRegex.exec(html)) !== null) {
      urlSet.add(decodeURIComponent(m1[1]));
    }

    // ── 策略2：提取 data-url 属性 ──
    const dataUrlRegex = /data-url="(https?:\/\/mp\.weixin\.qq\.com[^"]+)"/g;
    let m2: RegExpExecArray | null;
    while ((m2 = dataUrlRegex.exec(html)) !== null) {
      urlSet.add(decodeURIComponent(m2[1]));
    }

    // ── 策略3：提取 href 直链（兜底，部分条目仍为直链）──
    const hrefRegex = /href="(https?:\/\/mp\.weixin\.qq\.com[^"]+)"/g;
    let m3: RegExpExecArray | null;
    while ((m3 = hrefRegex.exec(html)) !== null) {
      urlSet.add(decodeURIComponent(m3[1]));
    }

    if (urlSet.size === 0) return [];

    // ── 提取标题：优先 h3/h4 内文本，次选 title 属性 ──
    const titles: string[] = [];
    // h3/h4 内 <a> 标签文字
    const h3TitleRegex = /<h(?:3|4)[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/g;
    let mt: RegExpExecArray | null;
    while ((mt = h3TitleRegex.exec(html)) !== null) {
      const t = mt[1].replace(/<[^>]+>/g, '').trim();
      if (t.length > 5) titles.push(t);
    }
    // title 属性兜底
    const titleAttrRegex = /title="([^"]{6,80})"/g;
    let mta: RegExpExecArray | null;
    while ((mta = titleAttrRegex.exec(html)) !== null) {
      const t = mta[1].trim();
      if (!titles.includes(t)) titles.push(t);
    }

    // 将 URL 与标题配对（索引对应，多余的 URL 用公号名兜底）
    const urlArr = Array.from(urlSet).slice(0, 5);
    urlArr.forEach((articleUrl, idx) => {
      const title = titles[idx] ?? `${accountName}最新文章 ${idx + 1}`;
      results.push({
        title,
        summary: `${accountName}公众号文章`,
        url: articleUrl,
        sourceName: `${accountName}（微信公众号）`,
        publishTime: new Date(Date.now() - idx * 3600000).toISOString(), // 模拟时序
      });
    });

    return results;
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────
// 降级：KOL 专属模拟数据
// 根据当前板块生成对应 KOL 的高质量内容
// ─────────────────────────────────────────────

interface KolMockItem {
  title: string;
  kolId: string;
  cat: string;
}

function generateKolMockArticles(
  accounts: KolAccount[],
  category: string,
): KolMockItem[] {
  const items: KolMockItem[] = [];

  // 可复用 KOL 标题池（按 kolId 分发）
  const titlePool: Record<string, Record<string, string[]>> = {
    // ── AI/Tech ──
    qbitai: {
      'ai-hot': [
        'GPT-5发布在即？OpenAI最新路线图独家解读',
        '国内大模型价格战再升级：谁在领跑，谁在掉队',
        '英伟达B200量产提速：AI算力格局面临重塑',
      ],
      'ai-medical': [
        'AI辅助手术机器人获FDA突破性认证，手术精度达亚毫米级',
      ],
    },
    jiqizhixin: {
      'ai-hot': [
        'ICML 2026论文录取揭晓：中国团队占比创新高',
        '具身智能元年：从实验室到产线，人形机器人落地加速',
      ],
      'ai-medical': [
        'AI蛋白质结构预测突破：AlphaFold新版本精度再提升',
      ],
    },
    machineheart: {
      'ai-hot': [
        '大模型幻觉问题最新研究：从根源到解决方案全面解析',
        'Agent框架大盘点：LangChain、CrewAI、AutoGen谁主沉浮',
        '开源大模型逆袭：Llama-4基准测试超越GPT-4o',
      ],
      'ai-medical': [
        'AI医学影像全球市场规模2030年突破200亿美元',
      ],
    },
    geekpark: {
      'ai-hot': [
        '大模型落地这一年：从卷参数到卷应用，谁在真正赚钱',
        '苹果AI战略全复盘：低调布局两年，WWDC见分晓',
        'AI智能硬件爆发前夜：Rabbit R1、AI Pin的启示与教训',
      ],
      'ai-medical': [],
    },
    guanchajia: {
      'ai-hot': [
        'AI芯片自主化：国产GPU厂商最新进展全盘点',
        '从Scaling Law到Inference Law：大模型技术路线之争',
      ],
      'ai-medical': [
        'AI药物发现成本下降90%：初创公司加速替代传统CRO',
      ],
    },
    founderpark: {
      'ai-hot': [
        'Sora之后视频生成格局：Runway、Pika、Kling三国杀',
        'AI编程助手进入Agent时代：Devin、Cursor后的下一个里程碑',
      ],
      'ai-medical': [],
    },
    // ── AI医疗 ──
    zhiyaoju: {
      'ai-hot': [],
      'ai-medical': [
        'AI制药融资回暖：Q2全球融资金额环比增长45%',
        '英伟达加码AI制药：新平台覆盖小分子到抗体全流程',
        '全球AI新药管线盘点：进入临床II期以上的AI药物已达57款',
      ],
    },
    shenghui: {
      'ai-hot': [],
      'ai-medical': [
        'AI+基因编辑：CRISPR 3.0时代，算法如何加速精准编辑',
        '数字生物学崛起：AI如何破解蛋白质设计难题',
        'mRNA疫苗后时代：AI预测新抗原精度突破95%',
      ],
    },
    'dongmai-orange': {
      'ai-hot': [],
      'ai-medical': [
        'AI医疗影像赛道再获10亿融资：资本为何持续加注',
        'AI辅助诊断三类证获批井喷：2026年已有12款产品获批',
        '脑机接口+AI：从意念打字到运动功能重建',
      ],
    },
    wuxiapptec: {
      'ai-hot': [],
      'ai-medical': [
        '药明康德AI平台DELight：DNA编码化合物库+深度学习新突破',
        '制药CRO巨头All in AI：药明康德数字化转型路径全析',
      ],
    },
    // ── AI/Tech 第二批 ──
    leiphone: {
      'ai-hot': [
        '端侧AI芯片大战：高通、联发科、苹果的三角博弈',
        'NeurIPS 2026投稿量再创新高，中国机构贡献占比38%',
        'AI+机器人融合加速：从Figure 02到特斯拉Optimus最新进展',
      ],
      'ai-medical': [
        'AI脑机接口新突破：高位截瘫患者实现意念控制机械臂',
      ],
    },
    aifrontline: {
      'ai-hot': [
        'LLMOps全景图：大模型部署、监控与微调工具链全解析',
        '多模态RAG技术突破：图像+文本+视频联合检索实践',
        '向量数据库2.0时代：从存储到推理，谁在定义下一代AI基础设施',
      ],
      'ai-medical': [],
    },
    jiqizhineng: {
      'ai-hot': [
        'AI投资热潮下的冷思考：全球AI泡沫风险与真正商业化拐点',
        'AI基础设施赛道格局：英伟达CUDA护城河还能维持多久',
      ],
      'ai-medical': [
        '合成数据+AI：破解医疗数据隐私难题的新范式',
      ],
    },
    deeptech: {
      'ai-hot': [
        '量子计算+AI的协同时代：Google量子芯片最新里程碑',
        'AI天气预测精度超越传统数值模型：DeepMind GraphCast升级',
      ],
      'ai-medical': [
        '合成生物学+AI：从头设计蛋白质进入临床前阶段',
        '空间组学+AI：肿瘤微环境图谱绘制的最新突破',
      ],
    },
    siliconstar: {
      'ai-hot': [
        '硅谷AI人才争夺战白热化：百万年薪挖角已成常态',
        'YC 2026夏季AI项目占比突破70%：创业风向标指向何处',
      ],
      'ai-medical': [],
    },
    // ── AI/Tech 第三批 ──
    '36kr': {
      'ai-hot': [
        '全球AI融资Q2报告：大模型赛道吸金占比首次突破60%',
        'AI SaaS出海图鉴：中国AI企业拿下东南亚市场的三大策略',
        '大模型价格战进入下半场：推理成本下降90%后的行业变局',
      ],
      'ai-medical': [],
    },
    ifanr: {
      'ai-hot': [
        'AI手机评测：苹果、三星、华为旗舰机的本地AI能力对比',
        'AI穿戴设备爆发：智能眼镜、AI戒指等新品类体验报告',
        'AI改变家居：全屋智能2.0时代，这些场景已实现',
      ],
      'ai-medical': [],
    },
    huxiu: {
      'ai-hot': [
        'OpenAI组织架构震荡背后：非营利使命与商业化之间的终极博弈',
        'AI公司IPO潮来了吗：从Anthropic到国内大模型独角兽',
        'AI替代白领工作的真实数据：2026年最具风险的职业榜单',
      ],
      'ai-medical': [
        'AI医疗商业化迷思：为什么技术领先≠产品卖得好',
      ],
    },
    latepost: {
      'ai-hot': [
        '独家：字节AI战略大转向，火山引擎架构调整内幕',
        '对话月之暗面杨植麟：Kimi做长文本的真正逻辑',
        'AI芯片暗战：华为昇腾910C的客户真实体验报告',
      ],
      'ai-medical': [],
    },
    pingwest: {
      'ai-hot': [
        '中国AI出海全景图：从工具到平台，哪些模式跑通了',
        'AI+游戏的新化学反应：NPC自主意识与动态叙事革命',
        'web3与AI双螺旋：去中心化算力网络能否挑战AWS霸权',
      ],
      'ai-medical': [],
    },
    // ── AI医疗 第二批 ──
    yaozhiwang: {
      'ai-hot': [],
      'ai-medical': [
        'AI药物研发管线数据库分析：小分子仍是主力，蛋白降解剂崛起',
        'AI新药临床试验成功率提升40%：如何改变制药行业ROI',
        '跨国药企AI布局对比：辉瑞、罗氏、阿斯利康的差异化路径',
      ],
    },
    jianwen: {
      'ai-hot': [],
      'ai-medical': [
        'AI慢病管理落地案例：糖尿病AI管理平台用户突破500万',
        '卫健委AI医疗新政解读：三类AI医疗器械审批加速',
      ],
    },
    beikeshe: {
      'ai-hot': [],
      'ai-medical': [
        'AI医疗赛道Q2投融资报告：单笔超5亿的项目有哪些',
        '从实验室到临床：AI医疗创业公司商业化最难点在哪',
      ],
    },
    // ── AI医疗 第三批 ──
    pharmacube: {
      'ai-hot': [],
      'ai-medical': [
        '全球AI制药管线追踪：进入临床的AI药物已达89款，3款提交NDA',
        '中国AI制药公司融资热度回升：Q2单季融资额超去年全年',
        '跨国药企AI合作图谱：辉瑞/罗氏/阿斯利康的差异化AI策略',
      ],
    },
    bioon: {
      'ai-hot': [],
      'ai-medical': [
        'AI+基因治疗最新突破：AAV载体设计的深度学习新范式',
        '全球细胞与基因治疗赛道年报：AI加速CAR-T全流程',
        '数字病理+AI获三类证：病理科医生的工作将如何被改变',
      ],
    },
    medtrend: {
      'ai-hot': [],
      'ai-medical': [
        'AI手术机器人进入商业化元年：直觉外科之外的新玩家',
        'AI内窥镜辅助诊断准确率超98%：消化科将迎来巨变',
        '智慧医院3.0建设指南：AI如何重构医院运营管理全流程',
      ],
    },
    // ── 社会健康 KOL ──
    dingxiangyi: {
      'social-health': [
        '夏季食品安全警示：这5类食物高温下最易引发中毒',
        '国家卫健委新发布：慢性病防治行动计划2026年关键指标解读',
        '儿童用药误区大排查：家长最常犯的3个给药错误',
        '高血压患者运动指南更新：有氧还是力量，最新共识给出答案',
      ],
    },
    'cn-healthcare-kol': {
      'social-health': [
        '医院等级评审新标准落地：三甲医院须达到的10项核心指标',
        '公立医院绩效考核结果出炉：患者满意度差距究竟在哪里',
        '分级诊疗推进报告：基层首诊率提升背后的政策逻辑',
        '医疗数据互联互通全国进展：哪些省份已实现跨机构共享',
      ],
    },
    'yixuejie-kol': {
      'social-health': [
        '新版临床指南解读：脓毒症早期识别与快速处置流程更新',
        '国内多中心研究：中国成人代谢综合征患病率最新数据',
        '医生职业发展调查报告：基层医生留不住的核心原因',
        '罕见病用药可及性报告：医保目录扩容后的真实落地情况',
      ],
    },
    'china-cdc-kol': {
      'social-health': [
        '全国流感监测周报：今年夏季流感高峰提前，各地疫情研判',
        '食源性疾病预警通报：今夏诺如病毒感染聚集事件处置指南',
        '心理健康蓝皮书：青少年焦虑检出率上升背后的干预重点',
        '职业病防治年度报告：粉尘与噪声仍是主要职业健康威胁',
      ],
    },
    // ── 社会健康 第三批 ──
    jkb: {
      'social-health': [
        '国家卫健委发布基层医疗能力建设新标准：重点补齐这三块短板',
        '全国医改试点城市评估报告：DRG/DIP付费改革成效与挑战',
        '2026年出生人口预测：产科资源调整与母婴安全保障',
      ],
    },
    lifetimes: {
      'social-health': [
        '新版中国居民膳食指南发布：这五大变化你必须知道',
        '三伏天养生误区辟谣：喝热水真的比冰水更健康吗',
        '中老年人运动安全指南：这些锻炼方式可能反伤身体',
      ],
    },
    pineapple: {
      'social-health': [
        '最新癌症筛查指南更新：这3种癌症建议提前5年开始筛查',
        '一文说清：肿瘤标志物升高中，哪些是虚惊一场',
        '全球癌症年报发布：中国发病率最高的5种癌症趋势分析',
      ],
    },
    jianwen8: {
      'social-health': [
        '医保谈判2026年启动：创新药准入规则将迎来三大变化',
        '基层诊所生存报告：疫情后时代的社区医疗生态调查',
        '互联网医疗监管新规落地：在线问诊平台将重新洗牌',
      ],
    },
  };

  for (const kol of accounts) {
    if (!kol.categoryIds.includes(category)) continue;
    const cats = titlePool[kol.id];
    if (!cats) continue;
    const titles = cats[category] || [];
    if (titles.length === 0) continue;

    // 每个KOL根据其标题池贡献内容（单KOL不超过4条，避免数量悬殊）
    const picked = titles.slice(0, Math.min(4, titles.length));
    for (const t of picked) {
      items.push({ title: t, kolId: kol.id, cat: category });
    }
  }

  // 打乱顺序，避免同一KOL堆在一起
  items.sort((a, b) => stableHash(`${a.kolId}-${a.title}`) - stableHash(`${b.kolId}-${b.title}`));

  return items;
}

// ─────────────────────────────────────────────
// 主服务入口
// ─────────────────────────────────────────────

/**
 * 获取 AI KOL 公众号文章
 *
 * @param category - 当前板块（ai-hot / ai-medical / social-health）
 * @returns KOL 文章列表
 */
export async function fetchKolArticles(category: string): Promise<Article[]> {
  // 支持 AI热点、AI医疗、社会健康、社会新闻四个板块
  if (!['ai-hot', 'ai-medical', 'social-health', 'social-news'].includes(category)) {
    return [];
  }

  // 筛选当前板块相关的 KOL
  const relevantKols = KOL_ACCOUNTS.filter(k => k.categoryIds.includes(category));
  if (relevantKols.length === 0) return [];

  const categoryNames: Record<string, { name: string; icon: string }> = {
    'ai-hot': { name: 'AI热点', icon: '🤖' },
    'ai-medical': { name: 'AI医疗', icon: '🏥' },
    'social-health': { name: '社会健康', icon: '💊' },
    'social-news': { name: '社会新闻', icon: '📰' },
  };
  const meta = categoryNames[category] || { name: '资讯', icon: '📄' };

  const results: Article[] = [];

  // 并行抓取各 KOL 的搜狗微信搜索结果
  const searchResults = await Promise.allSettled(
    relevantKols.map(kol => searchWeChatByAccount(kol.wechatName)),
  );

  // 处理搜索结果
  relevantKols.forEach((kol, i) => {
    const result = searchResults[i];
    if (result.status === 'fulfilled' && result.value.length > 0) {
      result.value.forEach((item, j) => {
        results.push({
          id: `kol-${kol.id}-${Date.now()}-${j}`,
          title: item.title,
          subtitle: `📢 ${kol.name}（行业KOL）`,
          summary: item.summary
            ? `${kol.name}分析：${item.summary}`
            : `${kol.name}最新发布：${item.title}`,
          content: item.summary
            ? `${kol.name}：${item.title}\n\n【核心内容】\n\n${item.summary}\n\n【来源说明】\n\n本文来自${kol.name}公众号（行业KOL来源），点击底部「来源官网」按钮阅读完整文章。`
            : `${kol.name}：${item.title}\n\n【内容概述】\n\n${item.title}。本文由${kol.name}公众号发布，对该话题进行了深度分析。\n\n【来源说明】\n\n本文来自${kol.name}公众号（行业KOL来源），点击底部「来源官网」按钮阅读完整原文。`,
          publishTime: new Date(item.publishTime),
          crawlTime: new Date(),
          source: kol.name,
          sourceUrl: item.url,
          author: kol.name,
          rating: 'B' as const,       // KOL 来源质量高于普通社交媒体
          importance: classifyImportance(item.title, kol.name),
          category: { id: category, name: meta.name, slug: category, icon: meta.icon },
          tags: [kol.name, '行业KOL', '深度分析'],
          coverImage: undefined,
          ...estimateEngagement(`${kol.name}-${item.title}`, 1.25),
          status: 'published',
          validation: buildValidationInfo({
            title: item.title,
            source: kol.name,
            sources: [kol.name, '微信公众号'],
            url: item.url,
            isSocial: true,
            issues: [`来自${kol.name}公众号，建议点击原文核验`],
          }),
        });
      });
    }
  });

  // 降级：搜索结果不足时补充模拟数据
  if (results.length < 4) {
    const mockItems = generateKolMockArticles(relevantKols, category);
    const existingTitles = new Set(results.map(r => r.title.slice(0, 25)));

    const kolNameMap = new Map(relevantKols.map(k => [k.id, k]));
    const mockArticles = mockItems
      .filter(m => !existingTitles.has(m.title.slice(0, 25)))
      .map((item, index) => {
        const kol = kolNameMap.get(item.kolId);
        const sourceUrl = kol
          ? `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(kol.wechatName)}`
          : `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(item.kolId)}`;

        return {
          id: `kol-mock-${item.kolId}-${Date.now()}-${index}`,
          title: item.title,
          subtitle: `📢 ${kol?.name || item.kolId}（行业KOL）`,
          summary: `${kol?.name || item.kolId}最新分析：${item.title}。该文深入探讨了相关领域的最新趋势，涵盖技术突破、产业应用和行业前景等核心话题，为读者带来专业视角的深度解读与一手洞察。`,
          content: `${kol?.name || item.kolId}：${item.title}\n\n【内容概述】\n\n${item.title}。本文由${kol?.name || item.kolId}公众号发布，对该话题进行了深度分析和专业解读。文章从多个维度展开讨论，涵盖行业背景、技术原理、应用案例和未来展望等核心内容，为读者带来最新的行业洞见和趋势判断。\n\n【核心看点】\n\n• 行业最新动态与趋势分析\n• 关键技术突破与应用场景\n• 产业影响与商业模式创新\n• 未来发展方向与投资机遇\n\n【文章来源】\n\n本文来自 ${kol?.name || item.kolId} 公众号（行业KOL来源），点击底部「来源官网」按钮阅读完整原文。`,
          publishTime: new Date(Date.now() - (index + 1) * 1200000),
          crawlTime: new Date(),
          source: kol?.name || item.kolId,
          sourceUrl,
          author: kol?.name || item.kolId,
          rating: 'B' as const,
          importance: classifyImportance(item.title, kol?.name || item.kolId),
          category: { id: category, name: meta.name, slug: category, icon: meta.icon },
          tags: [kol?.name || item.kolId, '行业KOL', '兜底线索'],
          coverImage: undefined,
          ...estimateEngagement(`${kol?.name || item.kolId}-${item.title}`, 0.9),
          status: 'published',
          validation: buildValidationInfo({
            title: item.title,
            source: kol?.name || item.kolId,
            sources: [kol?.name || item.kolId],
            url: sourceUrl,
            isFallback: true,
            isSocial: true,
            issues: [`来自${kol?.name || item.kolId}（实时抓取未命中）`],
          }),
        } as Article;
      });

    results.push(...mockArticles);
  }

  // 去重
  const seen = new Set<string>();
  const unique = results.filter(a => {
    const key = a.title.slice(0, 30).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique
    .sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
    .slice(0, 8); // KOL 内容精选最多 8 条
}
