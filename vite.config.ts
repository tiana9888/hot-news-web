import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 5173,
    proxy: {
      // 微博热搜 CORS 代理
      '/proxy/weibo': {
        target: 'https://weibo.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/proxy\/weibo/, ''),
      },
      // vvhan 热榜 API 代理
      '/proxy/vvhan': {
        target: 'https://api.vvhan.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/proxy\/vvhan/, ''),
      },
      // tenapi 热榜 API 代理
      '/proxy/tenapi': {
        target: 'https://tenapi.cn',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/proxy\/tenapi/, ''),
      },
      // GNews API 代理
      '/proxy/gnews': {
        target: 'https://gnews.io',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/proxy\/gnews/, ''),
      },
      // NewsData API 代理
      '/proxy/newsdata': {
        target: 'https://newsdata.io',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/proxy\/newsdata/, ''),
      },
      // TheGuardian API 代理
      '/proxy/guardian': {
        target: 'https://content.guardianapis.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/proxy\/guardian/, ''),
      },
      // RSS 代理 (allorigins)
      '/proxy/allorigins': {
        target: 'https://api.allorigins.win',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/proxy\/allorigins/, ''),
      },
      // rss2json 代理
      '/proxy/rss2json': {
        target: 'https://api.rss2json.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/proxy\/rss2json/, ''),
      },
      // 搜狗微信搜索 CORS 代理（绕过浏览器跨域限制，供 KOL 公众号抓取使用）
      '/proxy/sogou': {
        target: 'https://weixin.sogou.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/proxy\/sogou/, ''),
      },
    },
  },
})
