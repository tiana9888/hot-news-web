import { useEffect, useState } from 'react';

/**
 * 加载骨架屏组件
 * 模拟新闻列表卡片的 shimmer 动画效果
 * 在首次数据加载时展示，替代硬编码 mock 数据
 */

function SkeletonCard({ index }: { index: number }) {
  // 模拟不同卡片的宽度变化，让骨架屏看起来更自然
  const titleWidths = ['92%', '78%', '85%', '70%', '88%'];
  const descWidths = ['95%', '82%', '90%', '75%', '85%'];
  const animDelay = `${index * 0.08}s`;

  return (
    <div
      className="bg-white rounded-xl p-4 sm:p-5 border border-gray-100 shadow-sm"
      style={{ animationDelay: animDelay }}
    >
      {/* 来源标签行 */}
      <div className="flex items-center gap-2 mb-3">
        <div className="h-4 rounded-full bg-gray-200 animate-pulse w-16" />
        <div className="h-4 rounded-full bg-gray-200 animate-pulse w-20" />
      </div>

      {/* 标题 */}
      <div
        className="h-5 rounded bg-gray-200 animate-pulse mb-2"
        style={{ width: titleWidths[index % titleWidths.length], animationDelay: animDelay }}
      />

      {/* 摘要行 1 */}
      <div
        className="h-3.5 rounded bg-gray-100 animate-pulse mb-1.5"
        style={{ width: descWidths[index % descWidths.length], animationDelay: animDelay }}
      />
      {/* 摘要行 2 */}
      <div
        className="h-3.5 rounded bg-gray-100 animate-pulse mb-3"
        style={{ width: titleWidths[(index + 2) % titleWidths.length], animationDelay: animDelay }}
      />

      {/* 底部信息 */}
      <div className="flex items-center gap-4 mt-3">
        <div className="h-3 w-24 rounded bg-gray-100 animate-pulse" />
        <div className="h-3 w-16 rounded bg-gray-100 animate-pulse" />
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ count = 8 }: { count?: number }) {
  const [showHint, setShowHint] = useState(false);

  // 如果加载超过 3 秒，显示提示文字
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      {/* 加载状态提示 */}
      <div className="mb-4 flex items-center gap-2.5">
        <div className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-blue-500" />
        </div>
        <span className="text-sm text-gray-500 font-medium">
          正在获取最新资讯
          {showHint ? '，数据源较多请耐心等待...' : '...'}
        </span>
      </div>

      {/* 骨架卡片列表 */}
      <div className="space-y-3 sm:space-y-4">
        {Array.from({ length: count }, (_, i) => (
          <SkeletonCard key={i} index={i} />
        ))}
      </div>
    </div>
  );
}
