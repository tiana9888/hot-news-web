export interface ValidationResult {
  isValid: boolean;
  score: number;
  checks: ValidationCheck[];
  issues: ValidationIssue[];
}

export interface ValidationCheck {
  id: string;
  name: string;
  passed: boolean;
  score: number;
  maxScore: number;
}

export interface ValidationIssue {
  id: string;
  type: 'warning' | 'error';
  message: string;
  severity: number;
}

export const VALIDATION_CHECKS = [
  {
    id: 'source-verification',
    name: '来源验证',
    maxScore: 30,
    description: '验证信息来源的权威性和可信度'
  },
  {
    id: 'multi-source-cross-check',
    name: '多源交叉验证',
    maxScore: 25,
    description: '通过多个独立来源验证信息一致性'
  },
  {
    id: 'fact-check',
    name: '事实核查',
    maxScore: 20,
    description: '核查关键事实和数据的准确性'
  },
  {
    id: 'timeline-consistency',
    name: '时间线一致性',
    maxScore: 15,
    description: '验证事件时间线的合理性'
  },
  {
    id: 'author-credibility',
    name: '作者可信度',
    maxScore: 10,
    description: '评估作者背景和专业资质'
  }
];

const TRUSTED_SOURCES = [
  '新华社', '人民日报', '央视新闻', '新华网', '人民网',
  '光明网', '中国新闻网', '澎湃新闻', '界面新闻',
  '第一财经', '财新网', '36氪', '钛媒体', '虎嗅',
  '动脉网', '医学界', '丁香园', '健康界',
  'TechCrunch', 'MIT Technology Review', 'Wired',
  'Nature', 'Science', 'JAMA', 'The Lancet',
  '路透社', '彭博社', '华尔街日报'
];

const GOVERNMENT_SOURCES = [
  '国家卫健委', '国家药监局', '国家疾控中心',
  '工信部', '科技部', '教育部', '财政部',
  '国务院新闻办公室', '中国政府网'
];

export function validateArticle(article: {
  title: string;
  content: string;
  source: string;
  author?: string;
  publishTime: Date;
  relatedArticles?: { source: string; title: string }[];
}): ValidationResult {
  const checks: ValidationCheck[] = [];
  const issues: ValidationIssue[] = [];
  let totalScore = 0;

  const sourceScore = validateSource(article.source);
  checks.push(sourceScore);
  totalScore += sourceScore.score;

  const crossCheckScore = validateCrossSource(article.relatedArticles || []);
  checks.push(crossCheckScore);
  totalScore += crossCheckScore.score;

  const factScore = validateFacts(article.content);
  checks.push(factScore);
  totalScore += factScore.score;

  const timelineScore = validateTimeline(article.publishTime);
  checks.push(timelineScore);
  totalScore += timelineScore.score;

  const authorScore = validateAuthor(article.author);
  checks.push(authorScore);
  totalScore += authorScore.score;

  if (sourceScore.score < 15) {
    issues.push({
      id: 'untrusted-source',
      type: 'warning',
      message: `来源 "${article.source}" 可信度较低，请谨慎核实`,
      severity: 7
    });
  }

  if (crossCheckScore.score < 10) {
    issues.push({
      id: 'no-cross-verification',
      type: 'warning',
      message: '缺乏多源交叉验证，建议进一步核实',
      severity: 5
    });
  }

  if (containsSuspiciousContent(article.content)) {
    issues.push({
      id: 'suspicious-content',
      type: 'error',
      message: '内容包含可疑信息，需人工审核',
      severity: 9
    });
  }

  return {
    isValid: totalScore >= 60 && issues.every(issue => issue.type !== 'error'),
    score: totalScore,
    checks,
    issues
  };
}

function validateSource(source: string): ValidationCheck {
  const maxScore = 30;
  
  if (GOVERNMENT_SOURCES.includes(source)) {
    return { id: 'source-verification', name: '来源验证', passed: true, score: maxScore, maxScore };
  }
  
  if (TRUSTED_SOURCES.includes(source)) {
    return { id: 'source-verification', name: '来源验证', passed: true, score: maxScore * 0.9, maxScore };
  }
  
  if (source.includes('官网') || source.includes('官方')) {
    return { id: 'source-verification', name: '来源验证', passed: true, score: maxScore * 0.7, maxScore };
  }
  
  return { id: 'source-verification', name: '来源验证', passed: false, score: maxScore * 0.3, maxScore };
}

function validateCrossSource(relatedArticles: { source: string; title: string }[]): ValidationCheck {
  const maxScore = 25;
  
  if (relatedArticles.length >= 3) {
    const trustedCount = relatedArticles.filter(r => TRUSTED_SOURCES.includes(r.source)).length;
    if (trustedCount >= 2) {
      return { id: 'multi-source-cross-check', name: '多源交叉验证', passed: true, score: maxScore, maxScore };
    }
    return { id: 'multi-source-cross-check', name: '多源交叉验证', passed: true, score: maxScore * 0.7, maxScore };
  }
  
  if (relatedArticles.length === 2) {
    return { id: 'multi-source-cross-check', name: '多源交叉验证', passed: true, score: maxScore * 0.5, maxScore };
  }
  
  return { id: 'multi-source-cross-check', name: '多源交叉验证', passed: false, score: maxScore * 0.2, maxScore };
}

function validateFacts(content: string): ValidationCheck {
  const maxScore = 20;
  let score = maxScore;
  
  const suspiciousPatterns = [
    /绝对化|100%|完全|唯一|最最/g,
    /惊人发现|重大突破|革命性/g,
    /专家称|权威人士|内部消息/g,
    /不转不是中国人|速看|震惊/g
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(content)) {
      score -= 3;
    }
  }
  
  if (content.length < 100) {
    score -= 5;
  }
  
  return { 
    id: 'fact-check', 
    name: '事实核查', 
    passed: score >= 10, 
    score: Math.max(0, score), 
    maxScore 
  };
}

function validateTimeline(publishTime: Date): ValidationCheck {
  const maxScore = 15;
  const now = new Date();
  const hoursDiff = (now.getTime() - publishTime.getTime()) / (1000 * 60 * 60);
  
  if (hoursDiff < 24) {
    return { id: 'timeline-consistency', name: '时间线一致性', passed: true, score: maxScore, maxScore };
  }
  
  if (hoursDiff < 72) {
    return { id: 'timeline-consistency', name: '时间线一致性', passed: true, score: maxScore * 0.8, maxScore };
  }
  
  if (hoursDiff < 168) {
    return { id: 'timeline-consistency', name: '时间线一致性', passed: true, score: maxScore * 0.5, maxScore };
  }
  
  return { id: 'timeline-consistency', name: '时间线一致性', passed: false, score: maxScore * 0.2, maxScore };
}

function validateAuthor(author?: string): ValidationCheck {
  const maxScore = 10;
  
  if (!author) {
    return { id: 'author-credibility', name: '作者可信度', passed: false, score: maxScore * 0.3, maxScore };
  }
  
  if (author.includes('记者') || author.includes('编辑') || author.includes('研究员')) {
    return { id: 'author-credibility', name: '作者可信度', passed: true, score: maxScore, maxScore };
  }
  
  return { id: 'author-credibility', name: '作者可信度', passed: true, score: maxScore * 0.7, maxScore };
}

function containsSuspiciousContent(content: string): boolean {
  const dangerousPatterns = [
    /虚假信息|谣言|不实消息/g,
    /诈骗|骗局|虚假宣传/g,
    /敏感词1|敏感词2|敏感词3/g,
    /违法|违规|不良信息/g
  ];
  
  return dangerousPatterns.some(pattern => pattern.test(content));
}

export function getValidationStatus(score: number): 'verified' | 'pending' | 'warning' | 'rejected' {
  if (score >= 80) return 'verified';
  if (score >= 60) return 'pending';
  if (score >= 40) return 'warning';
  return 'rejected';
}