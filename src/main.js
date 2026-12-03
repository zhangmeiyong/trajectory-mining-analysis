import Vue from 'vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import 'ol/ol.css'
import App from './App.vue'
import router from './router'
import '@/assets/styles/index.css'
import '@/assets/styles/mining.css'
import '@/assets/styles/trajectory.css'
import '@/assets/styles/element-dark.css'

Vue.use(ElementUI, { size: 'small' })
Vue.config.productionTip = false

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')
