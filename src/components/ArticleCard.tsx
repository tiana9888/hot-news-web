import type { Article } from '../../types/article';
import { IMPORTANCE_LEVELS } from '../../config/importance';
import { downloadImage, formatTime } from '../utils/helpers';
import { formatUrl } from '../utils/urlHelper';

interface ArticleCardProps {
  article: Article;
  layout?: 'horizontal' | 'vertical';
  onClick?: () => void;
}

export default function ArticleCard({ article, layout = 'vertical', onClick }: ArticleCardProps) {
  const formattedSourceUrl = formatUrl(article.sourceUrl);

  const handleTitleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(formattedSourceUrl, '_blank', 'noopener,noreferrer');
  };

  if (layout === 'horizontal') {
    return (
      <div className="article-card-horizontal" onClick={onClick}>
        <div className="flex items-start gap-4">
          {article.coverImage && (
            <div className="relative w-24 sm:w-28 md:w-32 h-20 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden group">
              <img 
                src={article.coverImage} 
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  downloadImage(article.coverImage!, article.id);
                }}
                className="absolute bottom-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg"
                title="下载图片"
              >
                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-medium rounded-full border ${
                article.importance === 'A'
                  ? 'border-red-300 bg-red-50 text-red-600'
                  : article.importance === 'B'
                  ? 'border-blue-200 bg-blue-50 text-blue-600'
                  : 'border-gray-200 bg-gray-50 text-gray-500'
              }`}>
                <span className={`w-1 h-1 rounded-full ${
                  article.importance === 'A' ? 'bg-red-500' :
                  article.importance === 'B' ? 'bg-blue-500' : 'bg-gray-400'
                }`} />
                {IMPORTANCE_LEVELS[article.importance].label}
              </span>
              <span className="text-xs text-gray-500 font-medium">{article.category.name}</span>
            </div>
            
            <h3 
              onClick={handleTitleClick}
              className="text-base sm:text-lg font-semibold text-gray-900 mb-2 line-clamp-2 leading-snug cursor-pointer hover:text-blue-600 transition-colors duration-200 group"
              title={`点击查看原文: ${article.title}`}
            >
              {article.title}
              <span className="inline-block ml-1 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <svg className="w-3.5 h-3.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </span>
            </h3>
            
            <p className="text-sm text-gray-600 line-clamp-2 mb-3 hidden sm:block">
              {article.summary}
            </p>
            
            <div className="flex items-center justify-between">
              <a 
                href={formattedSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 group/link"
                title={`查看来源: ${article.source}`}
              >
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="underline decoration-dotted underline-offset-2">{article.source}</span>
              </a>
              <span className="text-xs text-gray-400 font-medium" title={`发布时间: ${new Date(article.publishTime).toLocaleString('zh-CN')}`}>
                {formatTime(article.publishTime)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="article-card-vertical" onClick={onClick}>
      {article.coverImage && (
        <div className="relative w-full h-32 sm:h-36 md:h-44 lg:h-48 sm:w-44 sm:shrink-0 sm:self-start rounded-t-xl sm:rounded-t-none sm:rounded-l-xl overflow-hidden group">
          <img 
            src={article.coverImage} 
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <button
            onClick={(e) => {
              e.stopPropagation();
              downloadImage(article.coverImage!, article.id);
            }}
            className="absolute bottom-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg"
            title="下载图片"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
      )}
      
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">{article.category.icon}</span>
            <span className="text-xs text-gray-500 font-medium">{article.category.name}</span>
            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-medium rounded-full border ${
              article.importance === 'A'
                ? 'border-red-300 bg-red-50 text-red-600'
                : article.importance === 'B'
                ? 'border-blue-200 bg-blue-50 text-blue-600'
                : 'border-gray-200 bg-gray-50 text-gray-500'
            }`}>
              <span className={`w-1 h-1 rounded-full ${
                article.importance === 'A' ? 'bg-red-500' :
                article.importance === 'B' ? 'bg-blue-500' : 'bg-gray-400'
              }`} />
              {IMPORTANCE_LEVELS[article.importance].label}
            </span>
          </div>
          
          <h3 
            onClick={handleTitleClick}
            className="text-base sm:text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-relaxed cursor-pointer hover:text-blue-600 transition-colors duration-200 group"
            title={`点击查看原文: ${article.title}`}
          >
            {article.title}
            <span className="inline-block ml-1 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </span>
          </h3>
          
          <p className="text-sm text-gray-600 line-clamp-3 mb-3 hidden md:block leading-relaxed">
            {article.summary}
          </p>
        </div>
        
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <a 
              href={formattedSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1.5 group/link"
              title={`查看原文: ${article.source} - ${article.title}`}
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <span className="underline decoration-dotted underline-offset-2">{article.source}</span>
            </a>
          </div>
          <span className="text-xs text-gray-400 font-medium" title={`发布时间: ${new Date(article.publishTime).toLocaleString('zh-CN')}`}>
            {formatTime(article.publishTime)}
          </span>
        </div>
      </div>
    </div>
  );
}
