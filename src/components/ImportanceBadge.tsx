import type { ArticleImportance } from '../../config/importance';
import { IMPORTANCE_LEVELS } from '../../config/importance';

interface ImportanceBadgeProps {
  importance: ArticleImportance;
  size?: 'sm' | 'md';
}

export default function ImportanceBadge({ importance, size = 'sm' }: ImportanceBadgeProps) {
  const level = IMPORTANCE_LEVELS[importance];
  const sizeClasses = size === 'md'
    ? 'px-3 py-1 text-sm'
    : 'px-2 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 ${sizeClasses} font-semibold rounded-full border ${level.borderColor} ${level.bgColor} ${level.color} transition-all`}
      title={`${level.label}级新闻：${level.description}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${importance === 'A' ? 'bg-red-500' : importance === 'B' ? 'bg-blue-500' : 'bg-gray-400'}`} />
      {level.label}级
    </span>
  );
}
