const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  // 相对路径加载资源，兼容子路径部署（GitHub Pages 项目页 / 任意目录）
  publicPath: './',
  // 发布产物不携带 source map，减小体积、避免暴露源码
  productionSourceMap: false,
  devServer: {
    proxy: {
      // 后端接口代理：浏览器同源请求 /business，由 dev-server 转发到 ngrok 隧道，
      // 规避跨域限制；ngrok-skip-browser-warning 跳过免费版 ngrok 的浏览器警告页。
      '/business': {
        target: 'https://geek-handcraft-afford.ngrok-free.dev',
        changeOrigin: true,
        headers: { 'ngrok-skip-browser-warning': 'true' }
      }
    }
  },
  chainWebpack: config => {
    config.plugin('html').tap(args => {
      args[0].title = '航迹挖掘分析平台'
      return args
    })
  }
})
