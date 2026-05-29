export const REALTIME_CONFIG = {
  polling: {
    aiHot: 30000, // 30秒
    aiMedical: 60000, // 60秒
    socialHealth: 90000, // 90秒
    socialNews: 120000, // 120秒
  },
  push: {
    enabled: true,
    sLevel: true, // S级新闻立即推送
    aLevel: true, // A级新闻推送
  },
  cache: {
    hotNews: 60000, // 1分钟
    normalNews: 300000, // 5分钟
    archivedNews: 3600000, // 1小时
  },
} as const;

export const SOURCE_CONFIG = {
  aiHot: [
    { id: '36kr', name: '36氪', priority: 1 },
    { id: 'tmtpost', name: '钛媒体', priority: 1 },
    { id: 'huxiu', name: '虎嗅', priority: 2 },
    { id: 'pingwest', name: '品玩', priority: 2 },
    { id: 'ifanr', name: '爱范儿', priority: 2 },
    { id: 'techcrunch', name: 'TechCrunch', priority: 2 },
    { id: 'mit', name: 'MIT Technology Review', priority: 1 },
  ],
  aiMedical: [
    { id: 'vcbeat', name: '动脉网', priority: 1 },
    { id: 'yixuejie', name: '医学界', priority: 1 },
    { id: 'dxy', name: '丁香园', priority: 1 },
    { id: 'cnhealthcare', name: '健康界', priority: 2 },
    { id: 'nature', name: 'Nature Medicine', priority: 1 },
  ],
  socialHealth: [
    { id: 'nhc', name: '国家卫健委', priority: 1 },
    { id: 'samr', name: '国家市场监管总局', priority: 1 },
    { id: 'chinacdc', name: '国家疾控中心', priority: 1 },
    { id: 'dxy', name: '丁香园', priority: 1 },
    { id: 'yixuejie', name: '医学界', priority: 2 },
  ],
  socialNews: [
    { id: 'xinhua', name: '新华社', priority: 1 },
    { id: 'people', name: '人民日报', priority: 1 },
    { id: 'cctv', name: '央视新闻', priority: 1 },
    { id: 'thepaper', name: '澎湃新闻', priority: 2 },
    { id: 'jiemian', name: '界面新闻', priority: 2 },
  ],
} as const;

export const UPDATE_STRATEGIES = {
  immediate: ['s', 'a'], // S级和A级新闻立即更新
  batch: ['b', 'c'], // B级和C级批量更新
} as const;
