import { useState } from 'react';
import type { Article } from '../../types/article';
import { NEWS_RATING_LEVELS } from '../../config/news-rating';

interface ArticleDetailProps {
  article: Article;
  onClose: () => void;
}

export default function ArticleDetail({ article, onClose }: ArticleDetailProps) {
  const [shareToast, setShareToast] = useState(false);
  const rating = NEWS_RATING_LEVELS[article.rating];

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleShare = async () => {
    const shareData = {
      title: article.title,
      text: article.summary,
      url: article.sourceUrl,
    };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
      } catch {
        // 用户取消分享，不报错
      }
    } else {
      try {
        await navigator.clipboard.writeText(article.sourceUrl);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2000);
      } catch {
        // 降级：复制失败时不处理
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div 
        className="bg-white w-full sm:w-[90%] md:w-[80%] lg:w-[70%] max-w-3xl max-h-[90vh] overflow-hidden rounded-t-3xl sm:rounded-3xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative">
          {article.coverImage && (
            <div className="w-full aspect-video relative overflow-hidden">
              <img 
                src={article.coverImage} 
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
          )}
          
          <button 
            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-lg"
            onClick={onClose}
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
            <div className="flex items-center gap-2 mb-2">
              <span className={`rating-badge ${
                article.rating === 'S' ? 'rating-s' :
                article.rating === 'A' ? 'rating-a' :
                article.rating === 'B' ? 'rating-b' : 'rating-c'
              }`}>
                {rating.label}
              </span>
              <span className="text-white/80 text-xs sm:text-sm">{article.category.name}</span>
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white">
              {article.title}
            </h1>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-200px)] sm:max-h-[calc(90vh-250px)]">
          <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-gray-500">
            <a 
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 group"
              title="点击访问来源官网"
            >
              📰 {article.source}
              <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span className="text-xs text-gray-400 ml-0.5">（来源官网）</span>
            </a>
            <span>{formatDate(article.publishTime)}</span>
            {article.author && <span>作者：{article.author}</span>}
          </div>

          {/* 多源验证信息 */}
          {article.validation && (
            <div className={`mb-4 px-3 py-2 rounded-lg text-xs flex items-center gap-2 ${
              article.validation.status === 'verified' ? 'bg-green-50 text-green-700 border border-green-200' :
              article.validation.status === 'warning'  ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' :
              article.validation.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
              'bg-gray-50 text-gray-600 border border-gray-200'
            }`}>
              <span>
                {article.validation.status === 'verified' ? '✅' :
                 article.validation.status === 'warning'  ? '⚠️' :
                 article.validation.status === 'rejected' ? '❌' : '🔍'}
              </span>
              <span>
                {article.validation.status === 'verified' ? `交叉验证通过（可信度 ${article.validation.score}分）` :
                 article.validation.status === 'warning'  ? `需要复核，建议多方核实（${article.validation.score}分）` :
                 article.validation.status === 'rejected' ? '疑似不实信息，请谨慎参考' :
                 `来源待核验（可信度 ${article.validation.score}分）`}
              </span>
              {article.validation.sources && article.validation.sources.length > 0 && (
                <span className="ml-1 text-gray-500">
                  来源记录：{article.validation.sources.join(' / ')}
                </span>
              )}
            </div>
          )}

          <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {article.content}
          </div>

          {/* 内容完整性提示 + 阅读原文入口 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-sm text-blue-700 mb-3">
              📰 以上为文章摘要。由于版权保护，完整内容需前往来源网站阅读。
            </p>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
            >
              <span>阅读完整原文</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-2">
              {article.tags.map(tag => (
                <span 
                  key={tag}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* 操作栏 */}
          <div className="mt-6 pt-4 border-t border-gray-100 relative">
            <div className="flex items-center gap-4">
              <button 
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors font-medium text-sm"
                onClick={handleShare}
              >
                <span>🔗</span>
                <span>分享</span>
              </button>
            </div>

            {/* 复制成功 Toast */}
            {shareToast && (
              <div className="absolute left-0 bottom-full mb-2 px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg shadow-lg whitespace-nowrap animate-fade-in">
                ✅ 链接已复制到剪贴板
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
