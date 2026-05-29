import { useState } from 'react';
import type { Article } from '../../types/article';
import ArticleCard from './ArticleCard';

interface SearchPanelProps {
  articles: Article[];
  onArticleClick: (article: Article) => void;
  onClose: () => void;
}

export default function SearchPanel({ articles, onArticleClick, onClose }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredArticles = articles.filter(article => {
    const matchesQuery = query === '' || 
      article.title.toLowerCase().includes(query.toLowerCase()) ||
      article.summary.toLowerCase().includes(query.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase())) ||
      article.source.toLowerCase().includes(query.toLowerCase());
    
    const matchesRating = !selectedRating || article.rating === selectedRating;
    const matchesCategory = !selectedCategory || article.category.id === selectedCategory;
    
    return matchesQuery && matchesRating && matchesCategory;
  });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-16 md:pt-20 px-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="搜索新闻..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full px-4 py-3 pl-10 text-base border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                autoFocus
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              onClick={onClose}
              className="p-3 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-sm text-gray-500 py-2">评级：</span>
            {['S', 'A', 'B', 'C'].map(rating => (
              <button
                key={rating}
                onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                  selectedRating === rating
                    ? rating === 'S' ? 'bg-red-500 text-white' :
                      rating === 'A' ? 'bg-orange-500 text-white' :
                      rating === 'B' ? 'bg-yellow-500 text-white' :
                      'bg-gray-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {rating}级
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-sm text-gray-500 py-2">分类：</span>
            {[
              { id: 'ai-hot', name: 'AI热点', icon: '🤖' },
              { id: 'ai-medical', name: 'AI医疗', icon: '🏥' },
              { id: 'social-health', name: '社会健康', icon: '❤️' },
              { id: 'social-news', name: '社会新闻', icon: '📰' }
            ].map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category.icon} {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">🔍</div>
              <p className="text-gray-500">未找到相关新闻</p>
              <p className="text-sm text-gray-400 mt-1">尝试调整搜索词或筛选条件</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 mb-3">找到 {filteredArticles.length} 条相关新闻</p>
              {filteredArticles.map(article => (
                <div
                  key={article.id}
                  onClick={() => {
                    onArticleClick(article);
                    onClose();
                  }}
                  className="cursor-pointer"
                >
                  <ArticleCard
                    article={article}
                    layout="horizontal"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
