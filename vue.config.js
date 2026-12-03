const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  // 相对路径加载资源，兼容子路径部署（GitHub Pages 项目页 / 任意目录）
  publicPath: './',
  // 发布产物不携带 source map，减小体积、避免暴露源码
  productionSourceMap: false,
  chainWebpack: config => {
    config.plugin('html').tap(args => {
      args[0].title = '航迹挖掘分析平台'
      return args
    })
  }
})
