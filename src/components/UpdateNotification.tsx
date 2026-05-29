import { useEffect } from 'react';
import type { Article } from '../../types/article';
import { NEWS_RATING_LEVELS } from '../../config/news-rating';

interface UpdateNotificationProps {
  article: Article;
  type: 'new' | 'update' | 'important';
  onDismiss: () => void;
  onClick: () => void;
  autoDismiss?: boolean;
}

export default function UpdateNotification({
  article,
  type,
  onDismiss,
  onClick,
  autoDismiss = true,
}: UpdateNotificationProps) {
  const rating = NEWS_RATING_LEVELS[article.rating];
  
  useEffect(() => {
    if (!autoDismiss) return;
    
    const timer = setTimeout(() => {
      onDismiss();
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [onDismiss, autoDismiss]);

  const getTypeIcon = () => {
    switch (type) {
      case 'important': return '⚠️';
      case 'new': return '✨';
      case 'update': return '🔄';
    }
  };

  const getTypeText = () => {
    switch (type) {
      case 'important': return '重大新闻';
      case 'new': return '最新消息';
      case 'update': return '内容更新';
    }
  };

  const getBadgeColor = () => {
    switch (article.rating) {
      case 'S': return 'bg-red-100 text-red-700';
      case 'A': return 'bg-orange-100 text-orange-700';
      case 'B': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="fixed top-16 md:top-24 right-3 md:right-6 z-50 max-w-sm w-full">
      <div 
        className={`${
          type === 'important' 
            ? 'bg-red-50 border-red-200' 
            : 'bg-white border-gray-200'
        } border rounded-xl shadow-xl overflow-hidden transition-all duration-300 animate-in slide-in-from-right`}
      >
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* 图标 */}
            <div className="flex-shrink-0">
              <div className={`w-10 h-10 rounded-lg ${
                type === 'important' ? 'bg-red-100' : 'bg-primary-100'
              } flex items-center justify-center text-xl`}>
                {getTypeIcon()}
              </div>
            </div>

            {/* 内容 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeColor()}`}>
                  {rating.label}
                </span>
                <span className="text-xs text-gray-500">{getTypeText()}</span>
              </div>
              
              <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">
                {article.title}
              </h4>
              
              <p className="text-xs text-gray-500 line-clamp-1">
                来自 {article.source}
              </p>
            </div>

            {/* 关闭按钮 */}
            <button
              onClick={onDismiss}
              className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={onClick}
              className="flex-1 px-3 py-1.5 bg-primary-500 text-white text-xs font-medium rounded-lg hover:bg-primary-600 transition-colors"
            >
              查看详情
            </button>
            <button
              onClick={onDismiss}
              className="px-3 py-1.5 text-gray-600 text-xs font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              稍后再看
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
