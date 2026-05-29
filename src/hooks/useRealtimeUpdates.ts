import { useState, useEffect, useCallback, useRef } from 'react';
import type { Article } from '../../types/article';
import { REALTIME_CONFIG } from '../../config/realtime';

interface UseRealtimeUpdatesOptions {
  categoryId: string;
  enabled?: boolean;
  interval?: number;
  /** 真实刷新回调，由 App 传入，触发六源并发拉取 */
  onFetch?: () => Promise<void>;
}

interface UpdateNotification {
  id: string;
  article: Article;
  type: 'new' | 'update' | 'important';
  timestamp: number;
}

const DEFAULT_POLL_INTERVAL = 300000; // 默认 5 分钟

export function useRealtimeUpdates({ 
  categoryId, 
  enabled = true,
  interval = DEFAULT_POLL_INTERVAL,
  onFetch,
}: UseRealtimeUpdatesOptions) {
  const [newArticles, setNewArticles] = useState<Article[]>([]);
  const [notifications, setNotifications] = useState<UpdateNotification[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [isAutoUpdating, setIsAutoUpdating] = useState(true);
  
  const lastCheckedRef = useRef<Date>(new Date());
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 用 ref 存储回调，切断 useCallback 依赖链，避免 effect 反复重建 ──
  const onFetchRef = useRef(onFetch);
  const intervalRef = useRef(interval);
  const enabledRef = useRef(enabled);

  // 每次渲染同步最新值到 ref（不触发依赖变化）
  useEffect(() => {
    onFetchRef.current = onFetch;
    intervalRef.current = interval;
    enabledRef.current = enabled;
  });

  // 计算轮询间隔（只依赖 categoryId，因为 interval 已通过 ref 持有）
  const getPollingInterval = useCallback(() => {
    const int = intervalRef.current;
    if (int) return int;
    
    // 兜底：按板块默认配置（仅在未传入 interval 时使用）
    const config = REALTIME_CONFIG.polling;
    switch (categoryId) {
      case 'ai-hot': return config.aiHot;
      case 'ai-medical': return config.aiMedical;
      case 'social-health': return config.socialHealth;
      case 'social-news': return config.socialNews;
      default: return DEFAULT_POLL_INTERVAL;
    }
  }, [categoryId]);

  // 检查并拉取新内容 —— 只依赖 enabled（通过 ref 访问 onFetch，不再每次渲染重建）
  const checkForUpdates = useCallback(async () => {
    if (!enabledRef.current) return;
    
    setIsLoading(true);
    
    try {
      const now = new Date();
      
      if (onFetchRef.current) {
        await onFetchRef.current();
      }
      
      lastCheckedRef.current = now;
      setLastUpdate(now);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to check for updates:', error);
      setIsLoading(false);
    }
  }, []); // 空依赖！通过 ref 访问一切可变值，checkForUpdates 永远稳定

  // 添加新文章
  const addNewArticle = useCallback((article: Article) => {
    setNewArticles(prev => [article, ...prev]);
    setHasUnread(true);
    
    const shouldNotify = 
      (article.rating === 'S' && REALTIME_CONFIG.push.sLevel) ||
      (article.rating === 'A' && REALTIME_CONFIG.push.aLevel);
    
    if (shouldNotify) {
      const notification: UpdateNotification = {
        id: `notif-${article.id}`,
        article,
        type: article.rating === 'S' ? 'important' : 'new',
        timestamp: Date.now(),
      };
      setNotifications(prev => [notification, ...prev].slice(0, 5));
    }
  }, []);

  // 清除未读状态
  const clearUnread = useCallback(() => {
    setHasUnread(false);
    setNewArticles([]);
  }, []);

  // 清除通知
  const dismissNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  // 手动刷新 - 会重置自动更新计时器
  const refresh = useCallback(() => {
    // 清除当前轮询
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    
    // 执行刷新
    checkForUpdates().then(() => {
      // 刷新完成后，重新启动轮询（如果自动更新是开启的）
      if (isAutoUpdating) {
        const pollInterval = getPollingInterval();
        const initialDelay = setTimeout(() => {
          checkForUpdates();
          pollingIntervalRef.current = setInterval(() => {
            checkForUpdates();
          }, pollInterval);
        }, pollInterval);
        
        // 存储新的定时器引用，用于下次清理
        pollingIntervalRef.current = initialDelay as any;
      }
    });
  }, [checkForUpdates, isAutoUpdating, getPollingInterval]);

  // 切换自动更新
  const toggleAutoUpdate = useCallback(() => {
    setIsAutoUpdating(prev => !prev);
  }, []);

  // ── 轮询：只在 isAutoUpdating / categoryId 切换时才重建 ──
  useEffect(() => {
    if (!isAutoUpdating) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    const pollInterval = getPollingInterval();
    // 首次更新延迟一个完整间隔后再开始（不与页面初始 loadArticles 同时触发）
    const initialDelay = setTimeout(() => {
      checkForUpdates();
      // 之后按 interval 周期轮询
      pollingIntervalRef.current = setInterval(() => {
        checkForUpdates();
      }, pollInterval);
    }, pollInterval);

    return () => {
      clearTimeout(initialDelay);
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [isAutoUpdating, getPollingInterval, checkForUpdates]);

  return {
    newArticles,
    notifications,
    lastUpdate,
    isLoading,
    hasUnread,
    isAutoUpdating,
    addNewArticle,
    clearUnread,
    dismissNotification,
    refresh,
    toggleAutoUpdate,
  };
}
