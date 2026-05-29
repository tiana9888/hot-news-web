import { useState } from 'react';
import { CATEGORIES } from '../../config/categories';

interface HeaderProps {
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
  activeImportance: string | null;
  onImportanceChange: (importance: string | null) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Header({ activeCategory, onCategoryChange, activeImportance, onImportanceChange, searchQuery, onSearchChange }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="w-full glass-effect border-b border-white/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative">
                <span className="text-2xl sm:text-3xl lg:text-4xl">📰</span>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold gradient-text">热点资讯</h1>
                <p className="text-xs text-gray-500 hidden sm:block">实时更新，权威发布</p>
              </div>
            </div>

            <nav className="hidden lg:flex items-center gap-2">
              {CATEGORIES.map((category, index) => (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                  className={`relative px-4 sm:px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${
                    activeCategory === category.id 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm sm:text-base">{category.icon}</span>
                    <span className="text-sm sm:text-base">{category.name}</span>
                  </span>
                  {activeCategory === category.id && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/30 rounded-full" />
                  )}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:flex items-center relative w-48 md:w-64">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="搜索新闻..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100/80 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 focus:bg-white transition-all duration-200"
                />
              </div>
              
              <button
                className="p-2 sm:p-3 rounded-full hover:bg-gray-100 transition-colors"
                onClick={() => setMobileMenuOpen(true)}
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pb-3 overflow-x-auto hide-scrollbar">
            <span className="text-xs text-gray-500 whitespace-nowrap shrink-0 font-medium">重要程度：</span>
            <button
              onClick={() => onImportanceChange(null)}
              className={`chip ${activeImportance === null ? 'chip-active' : 'chip-inactive'}`}
            >
              全部
            </button>
            {(['A', 'B', 'C'] as const).map(level => (
              <button
                key={level}
                onClick={() => onImportanceChange(level)}
                className={`chip ${
                  activeImportance === level
                    ? 'chip-active'
                    : 'chip-inactive'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full inline-block mr-1 ${
                  level === 'A' ? 'bg-red-500' : level === 'B' ? 'bg-blue-500' : 'bg-gray-400'
                }`} />
                {level === 'A' ? '重要' : level === 'B' ? '一般' : '普通'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 sm:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-menu w-full max-w-md ml-auto h-full bg-white" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📰</span>
                  <span className="text-lg font-bold">热点资讯</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="搜索新闻..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                </div>
              </div>

              <nav className="flex-1 p-4 space-y-2">
                {CATEGORIES.map(category => (
                  <button
                    key={category.id}
                    onClick={() => {
                      onCategoryChange(category.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                      activeCategory === category.id 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-2xl">{category.icon}</span>
                    <div className="flex-1 text-left">
                      <span className="font-medium block">{category.name}</span>
                      <span className="text-xs opacity-70 hidden">{category.description}</span>
                    </div>
                    {activeCategory === category.id && (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </nav>

              <div className="p-4 border-t border-gray-100">
                <span className="text-xs text-gray-500 mb-3 block font-medium">重要程度筛选</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      onImportanceChange(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeImportance === null ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    全部
                  </button>
                  {(['A', 'B', 'C'] as const).map(level => (
                    <button
                      key={level}
                      onClick={() => {
                        onImportanceChange(level);
                        setMobileMenuOpen(false);
                      }}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        activeImportance === level
                          ? level === 'A' ? 'bg-red-500 text-white' : level === 'B' ? 'bg-blue-500 text-white' : 'bg-gray-500 text-white'
                          : level === 'A' ? 'bg-red-50 text-red-600' : level === 'B' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {level === 'A' ? '重要' : level === 'B' ? '一般' : '普通'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
