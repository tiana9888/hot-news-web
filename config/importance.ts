/**
 * 新闻重要程度分类系统
 *
 * A 级（重要）：
 *   - 来源为国家/国际顶级权威媒体（新华社、央视、路透等）发布的重磅新闻
 *   - 标题包含「突发」「重大」「重磅」「紧急」等关键词
 *   - 涉及重大政策发布、国际事件、行业颠覆性突破
 *
 * B 级（正常）：
 *   - 来源为行业权威媒体（36氪、动脉网、澎湃等）发布的常规新闻
 *   - 涉及行业动态、企业重要动态、深度分析报道
 *
 * C 级（一般）：
 *   - 一般性资讯、快讯、转载内容
 *   - 自媒体来源或小众媒体
 */

export type ArticleImportance = 'A' | 'B' | 'C';

export interface ImportanceLevel {
  level: ArticleImportance;
  label: string;
  color: string;       // Tailwind color class
  bgColor: string;     // Tailwind bg color class
  borderColor: string; // Tailwind border color class
  description: string;
  criteria: string[];
}

export const IMPORTANCE_LEVELS: Record<ArticleImportance, ImportanceLevel> = {
  A: {
    level: 'A',
    label: '重要',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-300',
    description: '重大政策、突发事件、行业颠覆性事件',
    criteria: [
      '来源为国家级/国际级权威媒体',
      '标题含突发/重大/重磅/紧急等关键词',
      '涉及重大政策发布或国际事件',
      '行业颠覆性技术突破',
    ],
  },
  B: {
    level: 'B',
    label: '一般',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    description: '行业动态、深度分析、企业重要进展',
    criteria: [
      '来源为行业权威媒体',
      '涉及行业动态或企业重要动态',
      '深度分析报道或解读',
    ],
  },
  C: {
    level: 'C',
    label: '普通',
    color: 'text-gray-500',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    description: '一般性资讯、快讯、转载内容',
    criteria: [
      '一般性资讯或快讯',
      '自媒体/社交媒体来源',
      '转载或聚合内容',
    ],
  },
};

/**
 * A 级关键词：出现任一关键词，标题匹配即判定为 A 级
 */
const A_LEVEL_KEYWORDS = [
  '突发', '重大', '重磅', '紧急', 'breaking', 'urgent', 'exclusive',
  '国务院', '中央', '国家主席', '总理', '政治局',
  '主席令', '主席令', '战争', '核',
];

/**
 * A 级来源：这些来源发布的新闻默认为 B 级起步
 */
const A_LEVEL_SOURCES = [
  '新华社', '人民日报', '央视', 'xinhua', 'people daily',
  'reuters', '路透社', 'associated press', 'bbc',
  '国家卫健委', '国务院', '外交部',
];

/**
 * 根据标题、来源、发布时间综合判定重要程度
 */
export function classifyImportance(
  title: string,
  source: string,
  publishDate?: Date,
): ArticleImportance {
  const t = title.toLowerCase();
  const s = source.toLowerCase();

  // 1. 标题含重大关键词 → A 级
  if (A_LEVEL_KEYWORDS.some(kw => t.includes(kw.toLowerCase()))) {
    return 'A';
  }

  // 2. 顶级来源发布的内容 → B 级起步
  const isTopSource = A_LEVEL_SOURCES.some(ts => s.includes(ts.toLowerCase()));

  // 3. 结合时效性：24小时内的新闻权重更高
  const hoursAgo = publishDate
    ? (Date.now() - new Date(publishDate).getTime()) / (1000 * 60 * 60)
    : 48;
  const isRecent = hoursAgo < 24;

  if (isTopSource && isRecent) {
    // 顶级来源 + 新鲜 = 高概率 B 级
    // 标题长度 > 15 字（说明是完整标题而非快讯）→ B 级
    return title.length > 15 ? 'B' : 'C';
  }

  if (isTopSource) {
    // 顶级来源但较旧 → B 级
    return 'B';
  }

  // 4. 自媒体/社交媒体来源 → C 级
  const selfMediaSources = ['小红书', '抖音', '公众号', 'wechat', 'xiaohongshu', 'douyin'];
  if (selfMediaSources.some(sm => s.includes(sm.toLowerCase()))) {
    return 'C';
  }

  // 5. 默认：行业媒体的一般报道 → B 或 C
  return isRecent && title.length > 10 ? 'B' : 'C';
}
