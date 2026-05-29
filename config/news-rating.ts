export const NEWS_RATING_LEVELS: Record<string, {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  textColor: string;
  minScore: number;
  label: string;
  priority: number;
  description: string;
}> = {
  S: {
    id: 'S',
    name: 'S级',
    color: '#DC2626',
    bgColor: 'bg-red-500',
    textColor: 'text-red-500',
    minScore: 90,
    label: '重大',
    priority: 1,
    description: '全网高度关注的重大事件，具有全国或全球影响力'
  },
  A: {
    id: 'A',
    name: 'A级',
    color: '#EA580C',
    bgColor: 'bg-orange-500',
    textColor: 'text-orange-500',
    minScore: 70,
    label: '重要',
    priority: 2,
    description: '行业重要新闻，具有广泛关注度和影响力'
  },
  B: {
    id: 'B',
    name: 'B级',
    color: '#CA8A04',
    bgColor: 'bg-yellow-500',
    textColor: 'text-yellow-500',
    minScore: 40,
    label: '普通',
    priority: 3,
    description: '常规新闻资讯，具有一定关注度'
  },
  C: {
    id: 'C',
    name: 'C级',
    color: '#9CA3AF',
    bgColor: 'bg-gray-400',
    textColor: 'text-gray-400',
    minScore: 0,
    label: '一般',
    priority: 4,
    description: '一般性资讯，关注度较低'
  }
};

export type NewsRating = 'S' | 'A' | 'B' | 'C';

export const RATING_CRITERIA = {
  timeliness: {
    weight: 20,
    thresholds: {
      S: 60,
      A: 360,
      B: 1440,
      C: Infinity
    }
  },
  sourceAuthority: {
    weight: 25,
    levels: {
      national: 100,
      international: 90,
      industry: 75,
      general: 50,
      selfMedia: 25
    }
  },
  influence: {
    weight: 20,
    levels: {
      global: 100,
      national: 80,
      regional: 60,
      local: 40,
      limited: 20
    }
  },
  popularity: {
    weight: 15,
    levels: {
      veryHigh: 100,
      high: 75,
      medium: 50,
      low: 25
    }
  },
  originality: {
    weight: 10,
    levels: {
      exclusive: 100,
      original: 75,
      integrated: 50,
      reproduced: 25
    }
  },
  depth: {
    weight: 10,
    levels: {
      inDepth: 100,
      comprehensive: 75,
      factual: 50,
      brief: 25
    }
  }
};

export const SOURCE_AUTHORITY_MAP: Record<string, 'national' | 'international' | 'industry' | 'general' | 'selfMedia'> = {
  '新华社': 'national',
  '人民日报': 'national',
  '央视新闻': 'national',
  '新华网': 'national',
  '人民网': 'national',
  '光明网': 'national',
  '中国新闻网': 'national',
  '澎湃新闻': 'national',
  '界面新闻': 'national',
  '第一财经': 'national',
  '36氪': 'industry',
  '钛媒体': 'industry',
  '虎嗅': 'industry',
  '品玩': 'industry',
  '爱范儿': 'industry',
  '动脉网': 'industry',
  '医学界': 'industry',
  '丁香园': 'industry',
  '健康界': 'industry',
  'TechCrunch': 'international',
  'MIT Technology Review': 'international',
  'Wired': 'international',
  'The Verge': 'international',
  'Nature': 'international',
  'Science': 'international',
  'JAMA': 'international',
  'The Lancet': 'international',
  '华尔街日报': 'international',
  '路透社': 'international',
  '彭博社': 'international',
  '财新网': 'industry',
  '每日经济新闻': 'industry',
  '证券时报': 'industry',
  '科创板日报': 'industry',
  '创业邦': 'industry',
  '投资界': 'industry'
};

export function calculateRating(article: {
  publishTime: Date;
  source: string;
  influenceLevel: 'global' | 'national' | 'regional' | 'local' | 'limited';
  popularityLevel: 'veryHigh' | 'high' | 'medium' | 'low';
  originalityLevel: 'exclusive' | 'original' | 'integrated' | 'reproduced';
  depthLevel: 'inDepth' | 'comprehensive' | 'factual' | 'brief';
}): NewsRating {
  const now = new Date();
  const minutesSincePublish = (now.getTime() - article.publishTime.getTime()) / 60000;
  
  let score = 0;
  
  if (minutesSincePublish <= RATING_CRITERIA.timeliness.thresholds.S) {
    score += RATING_CRITERIA.timeliness.weight;
  } else if (minutesSincePublish <= RATING_CRITERIA.timeliness.thresholds.A) {
    score += RATING_CRITERIA.timeliness.weight * 0.8;
  } else if (minutesSincePublish <= RATING_CRITERIA.timeliness.thresholds.B) {
    score += RATING_CRITERIA.timeliness.weight * 0.5;
  } else {
    score += RATING_CRITERIA.timeliness.weight * 0.2;
  }
  
  const authorityLevel = SOURCE_AUTHORITY_MAP[article.source] || 'general';
  score += (RATING_CRITERIA.sourceAuthority.levels[authorityLevel] / 100) * RATING_CRITERIA.sourceAuthority.weight;
  
  score += (RATING_CRITERIA.influence.levels[article.influenceLevel] / 100) * RATING_CRITERIA.influence.weight;
  score += (RATING_CRITERIA.popularity.levels[article.popularityLevel] / 100) * RATING_CRITERIA.popularity.weight;
  score += (RATING_CRITERIA.originality.levels[article.originalityLevel] / 100) * RATING_CRITERIA.originality.weight;
  score += (RATING_CRITERIA.depth.levels[article.depthLevel] / 100) * RATING_CRITERIA.depth.weight;
  
  if (score >= NEWS_RATING_LEVELS.S.minScore) return 'S';
  if (score >= NEWS_RATING_LEVELS.A.minScore) return 'A';
  if (score >= NEWS_RATING_LEVELS.B.minScore) return 'B';
  return 'C';
}