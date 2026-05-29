export interface CategoryConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  subcategories: Subcategory[];
  sources: string[];
}

export interface Subcategory {
  id: string;
  name: string;
  slug: string;
  keywords: string[];
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'ai-hot',
    name: 'AI热点',
    slug: 'ai-hot',
    description: '全球人工智能领域最新动态，涵盖技术突破、产业应用、政策法规等',
    icon: '🤖',
    subcategories: [
      {
        id: 'ai-technology',
        name: '技术突破',
        slug: 'technology',
        keywords: ['大模型', '算法', '算力', '神经网络', 'AI芯片', '自然语言处理', '计算机视觉']
      },
      {
        id: 'ai-industry',
        name: '产业应用',
        slug: 'industry',
        keywords: ['智能制造', '智能交通', '金融科技', '教育AI', '娱乐AI', 'AI应用']
      },
      {
        id: 'ai-policy',
        name: '政策法规',
        slug: 'policy',
        keywords: ['AI政策', '数据安全', '伦理规范', 'AI治理', '监管']
      },
      {
        id: 'ai-enterprise',
        name: '企业动态',
        slug: 'enterprise',
        keywords: ['AI公司', '科技巨头', '融资', '投资', '并购', 'IPO', '股票', '市值']
      },
      {
        id: 'ai-research',
        name: '学术研究',
        slug: 'research',
        keywords: ['论文', '顶会', 'arXiv', 'NeurIPS', 'ICML', 'ACL', '技术报告']
      }
    ],
    sources: [
      '新华社', '人民日报', '央视新闻', '新华网', '人民网',
      '36氪', '钛媒体', '虎嗅', '品玩', '爱范儿',
      'TechCrunch', 'MIT Technology Review', 'Wired', 'The Verge',
      'Nature', 'Science', '界面新闻', '第一财经',
      '量子位', '新智元', '机器之心', '极客公园', '甲子光年', 'Founder Park',
      '雷锋网', 'AI前线', '机器之能', 'DeepTech深科技', '硅星人'
    ]
  },
  {
    id: 'ai-medical',
    name: 'AI医疗',
    slug: 'ai-medical',
    description: '人工智能在医疗健康领域的应用与创新',
    icon: '🏥',
    subcategories: [
      {
        id: 'ai-diagnosis',
        name: '诊断辅助',
        slug: 'diagnosis',
        keywords: ['AI诊断', '影像诊断', '病理分析', '辅助诊断', '医学影像']
      },
      {
        id: 'ai-drug',
        name: '药物研发',
        slug: 'drug',
        keywords: ['药物发现', '分子模拟', '临床试验', '新药研发']
      },
      {
        id: 'ai-health',
        name: '健康管理',
        slug: 'health',
        keywords: ['可穿戴', '健康监测', '慢病管理', '数字健康']
      },
      {
        id: 'ai-robot',
        name: '医疗机器人',
        slug: 'robot',
        keywords: ['手术机器人', '护理机器人', '康复设备']
      },
      {
        id: 'ai-healthcare',
        name: '医疗信息化',
        slug: 'healthcare',
        keywords: ['医疗大数据', '智慧医院', '远程医疗', '互联网医疗']
      },
      {
        id: 'ai-med-finance',
        name: '投融资',
        slug: 'finance',
        keywords: ['融资', '投资', 'IPO', '股票', '市值', '并购', '估值']
      }
    ],
    sources: [
      '动脉网', '医学界', '丁香园', '健康界',
      'Nature Medicine', 'The Lancet Digital Health', 'JAMA',
      '36氪', '钛媒体', '证券时报', '科创板日报',
      '国家药监局', '卫健委', 'FDA',
      '量子位', '新智元', '机器之心', '甲子光年',
      '智药局', '生辉', '动脉橙果局', '药明康德',
      '雷锋网', '机器之能', 'DeepTech深科技', '药智网', '健闻', '贝壳社'
    ]
  },
  {
    id: 'social-health',
    name: '社会健康',
    slug: 'social-health',
    description: '关注公众健康与社会卫生事件，守护全民健康',
    icon: '❤️',
    subcategories: [
      {
        id: 'infectious-disease',
        name: '传染病防控',
        slug: 'infectious-disease',
        keywords: ['传染病', '疫情', '防控', '疫苗', '病毒', '流行病', '流感', '登革热', '猴痘', '新冠', '结核病', '艾滋病', '肝炎', '疟疾']
      },
      {
        id: 'elderly-health',
        name: '老年健康',
        slug: 'elderly-health',
        keywords: ['老年人', '养老', '老年病', '康养', '长寿', '老龄化', '阿尔茨海默', '帕金森', '失能老人', '适老化', '养老院', '社区养老']
      },
      {
        id: 'food-safety',
        name: '食品安全',
        slug: 'food-safety',
        keywords: ['食品安全', '食品检测', '食品添加剂', '餐饮卫生', '预制菜', '地沟油', '过期食品', '农药残留', '食品召回', '餐饮监管']
      },
      {
        id: 'hospital-info',
        name: '医院动态',
        slug: 'hospital-info',
        keywords: ['医院', '医疗', '医生', '挂号', '就医', '医疗服务', '三甲医院', '基层医疗', '医患关系', '医疗纠纷', '医疗资源']
      },
      {
        id: 'public-health',
        name: '公共卫生',
        slug: 'public-health',
        keywords: ['公共卫生', '卫生事件', '健康科普', '卫生政策', '爱国卫生', '控烟', '戒烟', '无偿献血', '垃圾分类', '环境卫生', '饮用水安全', '职业病']
      },
      {
        id: 'mental-health',
        name: '心理健康',
        slug: 'mental-health',
        keywords: ['心理', '抑郁', '焦虑', '心理咨询', '精神健康', '失眠', '睡眠障碍', '青少年心理', '产后抑郁', '自闭症', '多动症', '心理危机干预']
      },
      {
        id: 'children-health',
        name: '儿童健康',
        slug: 'children-health',
        keywords: ['儿童', '疫苗接种', '儿科', '成长发育', '婴幼儿', '新生儿', '儿童近视', '儿童肥胖', '手足口病', '脊柱侧弯', '儿童用药']
      },
      {
        id: 'chronic-disease',
        name: '慢病管理',
        slug: 'chronic-disease',
        keywords: ['慢性病', '糖尿病', '高血压', '心脏病', '脑卒中', '癌症', '肿瘤', '慢阻肺', '肾病', '慢性病管理', '三高', '体检']
      },
      {
        id: 'maternal-health',
        name: '妇幼保健',
        slug: 'maternal-health',
        keywords: ['孕妇', '母婴', '妇幼保健', '产科', '产前检查', '月子中心', '母乳喂养', '两癌筛查', '宫颈癌疫苗', 'HPV']
      },
      {
        id: 'tcm-health',
        name: '中医药',
        slug: 'tcm-health',
        keywords: ['中医', '中药', '针灸', '推拿', '中西医结合', '中药现代化', '中医诊所', '药膳', '艾灸', '拔罐']
      },
      {
        id: 'medical-insurance',
        name: '医保政策',
        slug: 'medical-insurance',
        keywords: ['医保', '医疗保险', '医保改革', '医保目录', '异地就医', '大病保险', '医疗救助', '医保支付', 'DRG', '集采', '带量采购', '药品降价']
      },
      {
        id: 'environment-health',
        name: '环境健康',
        slug: 'environment-health',
        keywords: ['空气污染', '雾霾', 'PM2.5', '水污染', '土壤污染', '气候变化健康', '高温中暑', '辐射安全', '光污染', '噪声污染']
      },
    ],
    sources: [
      '丁香园', '医学界', '健康界', '动脉网',
      '新华社', '人民日报', '央视新闻',
      '国家卫健委', '国家疾控中心', '国家市场监管总局',
      '澎湃新闻', '界面新闻', '每日经济新闻', '中国中医药报',
      '丁香医生', '疾控科普',
    ]
  },
  {
    id: 'social-news',
    name: '社会新闻',
    slug: 'social-news',
    description: '全国社会热点事件与民生资讯',
    icon: '📰',
    subcategories: [
      {
        id: 'politics',
        name: '时政要闻',
        slug: 'politics',
        keywords: ['政策', '会议', '领导人', '政务', '法规']
      },
      {
        id: 'livelihood',
        name: '民生热点',
        slug: 'livelihood',
        keywords: ['教育', '就业', '住房', '医疗', '社保']
      },
      {
        id: 'economy',
        name: '经济发展',
        slug: 'economy',
        keywords: ['经济', 'GDP', '消费', '就业', '产业']
      },
      {
        id: 'society',
        name: '社会事件',
        slug: 'society',
        keywords: ['事件', '安全', '法治', '社会治理']
      },
      {
        id: 'culture',
        name: '文化体育',
        slug: 'culture',
        keywords: ['文化', '体育', '娱乐', '赛事']
      }
    ],
    sources: [
      '新华社', '人民日报', '央视新闻', '新华网', '人民网',
      '澎湃新闻', '界面新闻', '中国新闻网', '光明网',
      '中新社', '法新社', '路透社'
    ]
  }
];

export function getCategoryById(id: string): CategoryConfig | undefined {
  return CATEGORIES.find(cat => cat.id === id);
}

export function getSubcategoryById(categoryId: string, subcategoryId: string): Subcategory | undefined {
  const category = getCategoryById(categoryId);
  return category?.subcategories.find(sub => sub.id === subcategoryId);
}