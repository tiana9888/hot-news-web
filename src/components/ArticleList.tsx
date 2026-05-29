import { useEffect, useRef } from 'react';
import type { Article } from '../../types/article';
import ArticleCard from './ArticleCard';
import { IMPORTANCE_LEVELS } from '../../config/importance';
import { downloadImage, formatTime } from '../utils/helpers';
import { formatUrl } from '../utils/urlHelper';

interface ArticleListProps {
  articles: Article[];
  layout?: 'list' | 'grid';
  onArticleClick?: (article: Article) => void;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export default function ArticleList({ articles, layout = 'list', onArticleClick, hasMore = false, onLoadMore }: ArticleListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || !onLoadMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore]);
  if (articles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 sm:py-28">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-8 shadow-lg">
          <span className="text-5xl">📭</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-3">暂无相关新闻</h3>
        <p className="text-gray-500 text-center max-w-sm">换个分类看看，或者稍后再来</p>
      </div>
    );
  }

  if (layout === 'grid') {
    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {articles.map((article, index) => (
            <div
              key={article.id}
              className={`${index === 0 ? 'sm:col-span-2 sm:row-span-2' : ''}`}
            >
              <ArticleCard
                key={article.id}
                article={article}
                layout="vertical"
                onClick={() => onArticleClick?.(article)}
              />
            </div>
          ))}
        </div>
        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-6">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              加载更多...
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-7">
      {articles[0] && (() => {
        const featuredUrl = formatUrl(articles[0].sourceUrl);
        const handleFeaturedTitleClick = (e: React.MouseEvent) => {
          e.stopPropagation();
          window.open(featuredUrl, '_blank', 'noopener,noreferrer');
        };
        return (
        <div className="article-card-featured slide-up-animation">
          <div className="flex flex-col lg:flex-row">
            {articles[0].coverImage && (
              <div className="relative w-full lg:w-2/5 h-44 sm:h-52 lg:h-64 lg:min-h-[320px] overflow-hidden group">
                <img 
                  src={articles[0].coverImage} 
                  alt={articles[0].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-end">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadImage(articles[0].coverImage!, articles[0].id);
                    }}
                    className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg"
                    title="下载图片"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
            <div className="flex-1 p-5 sm:p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xl sm:text-2xl">{articles[0].category.icon}</span>
                  <span className="text-sm font-semibold text-gray-600">{articles[0].category.name}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${
                    articles[0].importance === 'A'
                      ? 'border-red-300 bg-red-50 text-red-600'
                      : articles[0].importance === 'B'
                      ? 'border-blue-200 bg-blue-50 text-blue-600'
                      : 'border-gray-200 bg-gray-50 text-gray-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      articles[0].importance === 'A' ? 'bg-red-500' :
                      articles[0].importance === 'B' ? 'bg-blue-500' : 'bg-gray-400'
                    }`} />
                    {IMPORTANCE_LEVELS[articles[0].importance].label}
                  </span>
                  <a 
                    href={featuredUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 group"
                    title={`查看来源: ${articles[0].source}`}
                  >
                    {articles[0].source}
                    <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
                <h2 
                  onClick={handleFeaturedTitleClick}
                  className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 line-clamp-2 leading-tight cursor-pointer hover:text-blue-600 transition-colors duration-200 group/title"
                  title={`点击查看原文: ${articles[0].title}`}
                >
                  {articles[0].title}
                  <span className="inline-block ml-2 text-blue-500 opacity-0 group-hover/title:opacity-100 transition-opacity duration-200">
                    <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </span>
                </h2>
                <p className="text-base text-gray-600 line-clamp-3 mb-4 hidden sm:block leading-relaxed">
                  {articles[0].summary}
                </p>
              </div>
              <div className="flex items-center justify-between pt-5 border-t border-gray-100">
                <a
                  href={featuredUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 group/link"
                  title={`查看来源: ${articles[0].source}`}
                >
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  {articles[0].source}
                </a>
                <span className="text-sm text-gray-500 font-medium" title={`发布时间: ${new Date(articles[0].publishTime).toLocaleString('zh-CN')}`}>
                  {formatTime(articles[0].publishTime)}
                </span>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {articles.slice(1).map((article, index) => (
          <div key={article.id} className="fade-in-animation" style={{ animationDelay: `${index * 60}ms` }}>
            <ArticleCard
              article={article}
              layout="vertical"
              onClick={() => onArticleClick?.(article)}
            />
          </div>
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-8">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span>正在加载更多新闻...</span>
          </div>
        </div>
      )}

      {!hasMore && articles.length > 0 && (
        <div className="flex justify-center py-6">
          <p className="text-gray-400 text-sm">— 已显示全部 {articles.length} 条新闻 —</p>
        </div>
      )}
    </div>
  );
}
