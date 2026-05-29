import { useState } from 'react';

interface UpdateIndicatorProps {
  hasUnread: boolean;
  unreadCount: number;
  lastUpdate: Date;
  isLoading: boolean;
  isAutoUpdating: boolean;
  updateInterval: number;
  onRefresh: () => void;
  onToggleAutoUpdate: () => void;
  onViewUpdates: () => void;
  onUpdateIntervalChange: (interval: number) => void;
}

export default function UpdateIndicator({
  hasUnread,
  unreadCount,
  lastUpdate,
  isLoading,
  isAutoUpdating,
  updateInterval,
  onRefresh,
  onToggleAutoUpdate,
  onViewUpdates,
  onUpdateIntervalChange,
}: UpdateIndicatorProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const formatLastUpdate = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const intervalOptions = [
    { value: 10, label: '10秒', description: '高频更新' },
    { value: 30, label: '30秒', description: '快速更新' },
    { value: 60, label: '1分钟', description: '标准更新' },
    { value: 300, label: '5分钟', description: '低频更新' },
    { value: 600, label: '10分钟', description: '慢速更新' },
    { value: 1800, label: '30分钟', description: '极低频更新' },
  ];

  return (
    <div className="w-full">
      <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isAutoUpdating ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-xs text-gray-500">
                {isAutoUpdating ? `自动更新 (${intervalOptions.find(o => o.value === updateInterval)?.label})` : '手动更新'}
              </span>
            </div>
            
            <span className="text-xs text-gray-400 hidden sm:block">
              更新于 {formatLastUpdate(lastUpdate)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasUnread && (
              <button
                onClick={onViewUpdates}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium hover:bg-blue-100 transition-colors"
              >
                <span className="relative">
                  🔔
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
                <span className="hidden sm:inline">{unreadCount}条新消息</span>
              </button>
            )}

            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
              title="手动刷新"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 z-50">
                    <div className="p-2">
                      <button
                        onClick={() => {
                          onToggleAutoUpdate();
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                      >
                        <span>{isAutoUpdating ? '⏸️' : '▶️'}</span>
                        <span>{isAutoUpdating ? '暂停自动更新' : '开启自动更新'}</span>
                      </button>
                      
                      <div className="border-t border-gray-100 my-1" />
                      
                      <button
                        onClick={() => {
                          setShowSettings(true);
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                      >
                        <span>⚙️</span>
                        <span>更新设置</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowSettings(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">更新设置</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  更新间隔时间
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {intervalOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => {
                        onUpdateIntervalChange(option.value);
                      }}
                      className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                        updateInterval === option.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className={`font-medium ${
                        updateInterval === option.value ? 'text-blue-600' : 'text-gray-700'
                      }`}>
                        {option.label}
                      </span>
                      <span className="text-xs text-gray-500">{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${isAutoUpdating ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span className="text-sm text-gray-700">自动更新</span>
                </div>
                <button
                  onClick={onToggleAutoUpdate}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    isAutoUpdating ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    isAutoUpdating ? 'translate-x-7' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
            
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <button
                onClick={() => setShowSettings(false)}
                className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
