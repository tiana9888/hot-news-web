import { useState } from 'react';

interface CategoryMenuProps {
  categories: { id: string; name: string; icon: string }[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
  onClose: () => void;
}

export default function CategoryMenu({ 
  categories, 
  activeCategory, 
  onCategoryChange, 
  onClose 
}: CategoryMenuProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 sm:hidden" onClick={onClose}>
      <div 
        className="absolute left-0 top-0 bottom-0 w-80 bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📰</span>
              <span className="text-lg font-bold">热点资讯</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <nav className="p-2">
          {categories.map(category => (
            <div key={category.id}>
              <button
                onMouseEnter={() => setHoveredCategory(category.id)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => {
                  onCategoryChange(category.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeCategory === category.id
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{category.icon}</span>
                <span className="font-medium flex-1 text-left">{category.name}</span>
                {activeCategory === category.id && (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>

              {hoveredCategory === category.id && activeCategory !== category.id && (
                <div className="ml-12 text-sm text-gray-500 mb-2">
                  点击切换到{category.name}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white">
          <div className="text-xs text-gray-400 text-center">
            © 2024 热点资讯
          </div>
        </div>
      </div>
    </div>
  );
}
