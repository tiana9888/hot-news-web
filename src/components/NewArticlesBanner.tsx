import type { Article } from '../../types/article';

interface NewArticlesBannerProps {
  count: number;
  articles: Article[];
  onView: () => void;
}

export default function NewArticlesBanner({ 
  count, 
  articles, 
  onView 
}: NewArticlesBannerProps) {
  if (count === 0) return null;

  const hasImportant = articles.some(a => a.rating === 'S' || a.rating === 'A');

  return (
    <div 
      className={`fixed top-28 md:top-36 left-4 right-4 md:left-auto md:right-6 md:w-80 z-40 cursor-pointer transition-all duration-300 ${
        hasImportant 
          ? 'bg-red-500 hover:bg-red-600' 
          : 'bg-primary-500 hover:bg-primary-600'
      } text-white rounded-xl shadow-lg px-4 py-3`}
      onClick={onView}
    >
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            {hasImportant ? '🔥' : '✨'}
          </div>
        </div>
        
        <div className="flex-1">
          <p className="text-sm font-medium">
            有 {count} 条新{hasImportant ? '重大' : ''}消息
          </p>
          <p className="text-xs text-white/80">
            点击查看最新内容
          </p>
        </div>

        <div className="flex-shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </div>
      </div>
    </div>
  );
}
