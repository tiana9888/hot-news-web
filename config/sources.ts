export interface NewsSource {
  id: string;
  name: string;
  url: string;
  logo?: string;
  description?: string;
  authorityLevel: 'official' | 'national' | 'international' | 'industry' | 'general' | 'selfMedia';
  categoryIds: string[];
  platform?: 'wechat' | 'xiaohongshu' | 'douyin' | 'weibo' | 'website';
  feedUrl?: string;
}

export const NEWS_SOURCES: NewsSource[] = [
  {
    id: 'xinhua',
    name: '新华社',
    url: 'https://www.xinhuanet.com',
    description: '国家通讯社，中国最大的新闻机构之一',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'ai-medical', 'social-health', 'social-news']
  },
  {
    id: 'people',
    name: '人民日报',
    url: 'https://www.people.com.cn',
    description: '中国共产党中央委员会机关报',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-health', 'social-news']
  },
  {
    id: 'cctv',
    name: '央视新闻',
    url: 'https://news.cctv.com',
    description: '中央广播电视总台新闻中心',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-health', 'social-news']
  },
  {
    id: 'xinhuanet',
    name: '新华网',
    url: 'https://www.xinhuanet.com',
    description: '新华社主办的新闻网站',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-health', 'social-news']
  },
  {
    id: 'people-daily',
    name: '人民网',
    url: 'https://www.people.com.cn',
    description: '人民日报社主办的新闻网站',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-health', 'social-news']
  },
  {
    id: '36kr',
    name: '36氪',
    url: 'https://36kr.com',
    description: '专注于互联网创业的科技媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'tmtpost',
    name: '钛媒体',
    url: 'https://www.tmtpost.com',
    description: '科技财经新媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'huxiu',
    name: '虎嗅',
    url: 'https://www.huxiu.com',
    description: '商业科技资讯平台',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot']
  },
  {
    id: 'pingwest',
    name: '品玩',
    url: 'https://www.pingwest.com',
    description: '聚焦全球科技创新的媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot']
  },
  {
    id: 'ifanr',
    name: '爱范儿',
    url: 'https://www.ifanr.com',
    description: '关注未来与创新的科技媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot']
  },
  {
    id: 'vcbeat',
    name: '动脉网',
    url: 'https://www.vcbeat.top',
    description: '医疗健康产业新媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'yixuejie',
    name: '医学界',
    url: 'https://www.yxj.org.cn',
    description: '医疗行业专业媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'dxy',
    name: '丁香园',
    url: 'https://www.dxy.cn',
    description: '专业医疗健康平台',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'cn-healthcare',
    name: '健康界',
    url: 'https://www.cn-healthcare.com',
    description: '医疗健康领域综合服务平台',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'techcrunch',
    name: 'TechCrunch',
    url: 'https://techcrunch.com',
    description: '全球知名科技新闻网站',
    authorityLevel: 'international',
    categoryIds: ['ai-hot']
  },
  {
    id: 'mit-tech',
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com',
    description: '麻省理工学院旗下科技评论',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'wired',
    name: 'Wired',
    url: 'https://www.wired.com',
    description: '关注科技文化的前沿媒体',
    authorityLevel: 'international',
    categoryIds: ['ai-hot']
  },
  {
    id: 'theverge',
    name: 'The Verge',
    url: 'https://www.theverge.com',
    description: '科技新闻与评论网站',
    authorityLevel: 'international',
    categoryIds: ['ai-hot']
  },
  {
    id: 'nature',
    name: 'Nature',
    url: 'https://www.nature.com',
    description: '世界顶级科学期刊',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'science',
    name: 'Science',
    url: 'https://www.science.org',
    description: '美国科学促进会官方期刊',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'jama',
    name: 'JAMA',
    url: 'https://jamanetwork.com',
    description: '美国医学会杂志',
    authorityLevel: 'international',
    categoryIds: ['ai-medical']
  },
  {
    id: 'lancet',
    name: 'The Lancet',
    url: 'https://www.thelancet.com',
    description: '全球顶级医学期刊',
    authorityLevel: 'international',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'wsj',
    name: '华尔街日报',
    url: 'https://www.wsj.com',
    description: '全球知名财经媒体',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'reuters',
    name: '路透社',
    url: 'https://www.reuters.com',
    description: '国际知名通讯社',
    authorityLevel: 'international',
    categoryIds: ['social-news']
  },
  {
    id: 'bloomberg',
    name: '彭博社',
    url: 'https://www.bloomberg.com',
    description: '全球领先的财经资讯提供商',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: 'caixin',
    name: '财新网',
    url: 'https://www.caixin.com',
    description: '财经新闻与资讯平台',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'social-news']
  },
  {
    id: 'nbd',
    name: '每日经济新闻',
    url: 'https://www.nbd.com.cn',
    description: '综合性财经日报',
    authorityLevel: 'industry',
    categoryIds: ['social-news', 'social-health']
  },
  {
    id: 'securities',
    name: '证券时报',
    url: 'https://www.stcn.com',
    description: '证券市场权威媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical']
  },
  {
    id: 'kcb',
    name: '科创板日报',
    url: 'https://www.kcbcn.com',
    description: '聚焦科创板的财经媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical']
  },
  {
    id: 'thepaper',
    name: '澎湃新闻',
    url: 'https://www.thepaper.cn',
    description: '时政新闻与思想平台',
    authorityLevel: 'national',
    categoryIds: ['social-news', 'social-health']
  },
  {
    id: 'jiemian',
    name: '界面新闻',
    url: 'https://www.jiemian.com',
    description: '财经商业新闻平台',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-news', 'social-health']
  },
  {
    id: 'chinanews',
    name: '中国新闻网',
    url: 'https://www.chinanews.com',
    description: '中国新闻社主办的新闻网站',
    authorityLevel: 'national',
    categoryIds: ['social-news']
  },
  {
    id: 'gmw',
    name: '光明网',
    url: 'https://www.gmw.cn',
    description: '光明日报旗下新闻网站',
    authorityLevel: 'national',
    categoryIds: ['social-news']
  },
  {
    id: 'chinanews-service',
    name: '中新社',
    url: 'https://www.chinanews.com',
    description: '中国新闻社',
    authorityLevel: 'national',
    categoryIds: ['social-news']
  },
  {
    id: 'afp',
    name: '法新社',
    url: 'https://www.afp.com',
    description: '法国新闻社',
    authorityLevel: 'international',
    categoryIds: ['social-news']
  },
  {
    id: 'nhc',
    name: '国家卫健委',
    url: 'http://www.nhc.gov.cn',
    description: '国家卫生健康委员会',
    authorityLevel: 'national',
    categoryIds: ['ai-medical', 'social-health']
  },
  {
    id: 'nmpa',
    name: '国家药监局',
    url: 'http://www.nmpa.gov.cn',
    description: '国家药品监督管理局',
    authorityLevel: 'national',
    categoryIds: ['ai-medical']
  },
  {
    id: 'china-cdc',
    name: '国家疾控中心',
    url: 'https://www.chinacdc.cn',
    description: '中国疾病预防控制中心',
    authorityLevel: 'national',
    categoryIds: ['social-health']
  },
  {
    id: 'samr',
    name: '国家市场监管总局',
    url: 'http://www.samr.gov.cn',
    description: '国家市场监督管理总局',
    authorityLevel: 'national',
    categoryIds: ['social-health']
  },
  {
    id: 'fda',
    name: 'FDA',
    url: 'https://www.fda.gov',
    description: '美国食品药品监督管理局',
    authorityLevel: 'international',
    categoryIds: ['ai-medical']
  },
  {
    id: 'first-finance',
    name: '第一财经',
    url: 'https://www.yicai.com',
    description: '中国领先的财经媒体集团',
    authorityLevel: 'national',
    categoryIds: ['ai-hot', 'social-news']
  },
  {
    id: 'cyzone',
    name: '创业邦',
    url: 'https://www.cyzone.cn',
    description: '创业服务平台',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical']
  },
  {
    id: '360ft',
    name: '投资界',
    url: 'https://www.pedaily.cn',
    description: '中国股权投资领域权威媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical']
  },

  // ===== AI KOL 行业大号 =====
  {
    id: 'qbitai',
    name: '量子位',
    url: 'https://www.qbitai.com',
    description: 'AI科技媒体，专注人工智能前沿技术与产业深度报道',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'jiqizhixin',
    name: '新智元',
    url: 'https://www.jiqizhixin.com',
    description: '人工智能领域头部媒体，聚焦AI技术突破与行业应用',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'zhiyaoju',
    name: '智药局',
    url: 'https://mp.weixin.qq.com',
    description: 'AI+药物研发垂直媒体，专注AI制药前沿趋势与产业分析',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'jiqizhixin2',
    name: '机器之心',
    url: 'https://www.jiqizhixin.com',
    description: '中国领先AI科技媒体，专注人工智能前沿研究与产业应用深度报道',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'geekpark',
    name: '极客公园',
    url: 'https://www.geekpark.net',
    description: '知名科技媒体，聚焦AI创新、科技商业与产品趋势',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'guanchajia',
    name: '甲子光年',
    url: 'https://www.jazzyear.com',
    description: '硬科技产业深度媒体，覆盖AI、半导体、自动化等前沿赛道',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'founderpark',
    name: 'Founder Park',
    url: 'https://founderpark.com',
    description: 'AI创业生态平台，聚焦AI创业者洞见与行业趋势',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'shenghui',
    name: '生辉',
    url: 'https://www.scicn.cn',
    description: '前沿生命科学与生物技术媒体，聚焦AI+生物医药交叉前沿',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'dongmai-orange',
    name: '动脉橙果局',
    url: 'https://www.vcbeat.net',
    description: '医疗创新孵化与投融资平台，覆盖AI医疗创业与前沿技术转化',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'wuxiapptec',
    name: '药明康德',
    url: 'https://www.wuxiapptec.com',
    description: '全球医药研发龙头，深度参与AI制药与药物发现自动化',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'leiphone',
    name: '雷锋网',
    url: 'https://www.leiphone.com',
    description: '知名AI科技媒体，深耕人工智能、智能驾驶、IoT等前沿领域',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'aifrontline',
    name: 'AI前线',
    url: 'https://www.infoq.cn/topic/ai',
    description: 'InfoQ旗下AI技术前线，面向AI开发者与工程师的前沿资讯',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'jiqizhineng',
    name: '机器之能',
    url: 'https://www.jiqizhineng.com',
    description: 'AI产业深度媒体，聚焦AI技术商业化和产业落地分析',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'deeptech',
    name: 'DeepTech深科技',
    url: 'https://www.deeptechchina.com',
    description: '硬科技深度媒体，覆盖AI、生物技术、新能源等前沿科技',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'siliconstar',
    name: '硅星人',
    url: 'https://www.guixingren.com',
    description: '硅谷+中国AI创投连线，聚焦全球AI创业与技术创新',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'yaozhiwang',
    name: '药智网',
    url: 'https://www.yaozh.com',
    description: '医药大数据平台，覆盖AI制药、药物研发数据与产业分析',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'jianwen',
    name: '健闻',
    url: 'https://mp.weixin.qq.com',
    description: '医疗健康深度媒体，聚焦AI医疗应用与数字健康前沿',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  {
    id: 'beikeshe',
    name: '贝壳社',
    url: 'https://www.bio4p.com',
    description: '医疗健康创业社区，覆盖AI医疗创业、投融资与产业创新',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical'],
    platform: 'wechat',
  },
  // ── 社会健康 KOL ──
  {
    id: 'dingxiangyi',
    name: '丁香医生',
    url: 'https://dxy.com',
    description: '丁香园旗下大众健康科普权威账号，粉丝数千万，覆盖疾病预防、用药安全与健康生活',
    authorityLevel: 'official',
    categoryIds: ['social-health'],
    platform: 'wechat',
  },
  {
    id: 'cn-healthcare-kol',
    name: '健康界',
    url: 'https://www.cn-healthcare.com',
    description: '医疗机构管理与医院动态专业媒体，面向医院院长及医疗管理者',
    authorityLevel: 'industry',
    categoryIds: ['social-health'],
    platform: 'wechat',
  },
  {
    id: 'yixuejie-kol',
    name: '医学界',
    url: 'https://www.yxj.org.cn',
    description: '临床医生社区与医疗专业人士权威平台，聚焦诊疗进展与学术前沿',
    authorityLevel: 'industry',
    categoryIds: ['social-health'],
    platform: 'wechat',
  },
  {
    id: 'china-cdc-kol',
    name: '疾控科普',
    url: 'https://www.chinacdc.cn',
    description: '中国疾病预防控制中心官方科普账号，权威公共卫生信息与传染病防控指导',
    authorityLevel: 'official',
    categoryIds: ['social-health'],
    platform: 'wechat',
  },
  {
    id: 'nature-medicine',
    name: 'Nature Medicine',
    url: 'https://www.nature.com/naturemedicine',
    description: 'Nature旗下医学子刊',
    authorityLevel: 'international',
    categoryIds: ['ai-medical']
  },
  {
    id: 'lancet-digital',
    name: 'The Lancet Digital Health',
    url: 'https://www.thelancet.com/journals/landig',
    description: '柳叶刀子刊，专注数字健康',
    authorityLevel: 'international',
    categoryIds: ['ai-medical']
  },
  {
    id: 'openai-news',
    name: 'OpenAI News',
    url: 'https://openai.com/news/',
    description: 'OpenAI 官方新闻与研究更新',
    authorityLevel: 'official',
    categoryIds: ['ai-hot'],
    platform: 'website',
    feedUrl: 'https://openai.com/news/rss.xml',
  },
  {
    id: 'microsoft-ai-blog',
    name: 'Microsoft AI Blog',
    url: 'https://blogs.microsoft.com/ai/',
    description: '微软 AI 官方博客与产品动态',
    authorityLevel: 'official',
    categoryIds: ['ai-hot'],
    platform: 'website',
    feedUrl: 'https://blogs.microsoft.com/ai/feed/',
  },
  {
    id: 'nvidia-ai-blog',
    name: 'NVIDIA AI Blog',
    url: 'https://blogs.nvidia.com/blog/category/deep-learning/',
    description: 'NVIDIA 深度学习、GPU 与 AI 基础设施动态',
    authorityLevel: 'official',
    categoryIds: ['ai-hot'],
    platform: 'website',
    feedUrl: 'https://blogs.nvidia.com/blog/category/deep-learning/feed/',
  },
  {
    id: 'arxiv-ai',
    name: 'arXiv AI/ML',
    url: 'https://arxiv.org/list/cs.AI/recent',
    description: 'arXiv 人工智能与机器学习论文源',
    authorityLevel: 'international',
    categoryIds: ['ai-hot', 'ai-medical'],
    platform: 'website',
  },
  {
    id: 'nih-news',
    name: 'NIH News Releases',
    url: 'https://www.nih.gov/news-events/news-releases',
    description: '美国国立卫生研究院官方新闻',
    authorityLevel: 'official',
    categoryIds: ['social-health', 'ai-medical'],
    platform: 'website',
    feedUrl: 'https://www.nih.gov/news-events/news-releases/feed',
  },
  {
    id: 'mobihealthnews',
    name: 'MobiHealthNews',
    url: 'https://www.mobihealthnews.com',
    description: '国际数字医疗与健康科技媒体',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health'],
    platform: 'website',
    feedUrl: 'https://www.mobihealthnews.com/rss.xml',
  },
  {
    id: 'tencent-tech-wechat',
    name: '腾讯科技',
    url: 'https://tech.qq.com',
    description: '腾讯科技公众号与科技新闻源',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot', 'social-news'],
    platform: 'wechat',
  },
  {
    id: 'aliyun-dev-wechat',
    name: '阿里云开发者',
    url: 'https://developer.aliyun.com',
    description: '阿里云开发者公众号，覆盖云计算、AI工程实践与开发者生态',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'volcengine-wechat',
    name: '火山引擎',
    url: 'https://www.volcengine.com',
    description: '火山引擎公众号，覆盖大模型、云服务和企业 AI 应用',
    authorityLevel: 'industry',
    categoryIds: ['ai-hot'],
    platform: 'wechat',
  },
  {
    id: 'cyzone-health-wechat',
    name: '赛柏蓝',
    url: 'https://mp.weixin.qq.com',
    description: '医药产业政策、医疗健康商业与监管动态公众号',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health'],
    platform: 'wechat',
  },
  {
    id: 'eyaojingliren-wechat',
    name: 'E药经理人',
    url: 'https://mp.weixin.qq.com',
    description: '医药产业、创新药与数字医疗商业分析公众号',
    authorityLevel: 'industry',
    categoryIds: ['ai-medical', 'social-health'],
    platform: 'wechat',
  },

  // ===== 社交媒体平台数据源 =====
  {
    id: 'wechat-articles',
    name: '微信公众号',
    url: 'https://mp.weixin.qq.com',
    description: '微信公众号文章聚合，覆盖科技/AI/医疗/社会热点领域',
    authorityLevel: 'selfMedia',
    categoryIds: ['ai-hot', 'ai-medical', 'social-health', 'social-news'],
    platform: 'wechat',
  },
  {
    id: 'xiaohongshu',
    name: '小红书',
    url: 'https://www.xiaohongshu.com',
    description: '生活方式社区，覆盖健康养生、科技数码、社会热点话题',
    authorityLevel: 'selfMedia',
    categoryIds: ['ai-hot', 'social-health', 'social-news'],
    platform: 'xiaohongshu',
  },
  {
    id: 'douyin',
    name: '抖音',
    url: 'https://www.douyin.com',
    description: '短视频平台热点内容，覆盖社会新闻、科技科普、健康养生',
    authorityLevel: 'selfMedia',
    categoryIds: ['ai-hot', 'social-health', 'social-news'],
    platform: 'douyin',
  },
  {
    id: 'wechat-general',
    name: '微信',
    url: 'https://weixin.qq.com',
    description: '微信生态内容，包括朋友圈热文、搜一搜热点等',
    authorityLevel: 'selfMedia',
    categoryIds: ['social-health', 'social-news'],
    platform: 'wechat',
  },
];

export function getSourceByName(name: string): NewsSource | undefined {
  return NEWS_SOURCES.find(source => source.name === name);
}

export function getSourceById(id: string): NewsSource | undefined {
  return NEWS_SOURCES.find(source => source.id === id);
}

export function getSourcesByCategory(categoryId: string): NewsSource[] {
  return NEWS_SOURCES.filter(source => source.categoryIds.includes(categoryId));
}
