import Vue from 'vue'

const ToastConstructor = Vue.extend({
  data() {
    return {
      visible: false,
      message: '',
      type: 'info',
      timer: null
    }
  },
  render(h) {
    if (!this.visible) return h(false)
    const icons = {
      success: '✓',
      error: '✕',
      warning: '!',
      info: 'i'
    }
    return h('div', {
      class: ['app-toast', `toast-${this.type}`]
    }, [
      h('span', { class: 'toast-icon' }, icons[this.type]),
      h('span', this.message)
    ])
  }
})

function show(message, type = 'info', duration) {
  // 错误提示停留更久，确保用户能读完接口返回的 msg
  const finalDuration = duration || (type === 'error' ? 4500 : 2500)
  const instance = new ToastConstructor({ el: document.createElement('div') })
  instance.message = message
  instance.type = type
  instance.visible = true
  document.body.appendChild(instance.$el)
  instance.timer = setTimeout(() => {
    instance.visible = false
    setTimeout(() => {
      document.body.removeChild(instance.$el)
      instance.$destroy()
    }, 300)
  }, finalDuration)
}

export default {
  success(message, duration) {
    show(message, 'success', duration)
  },
  error(message, duration) {
    show(message, 'error', duration)
  },
  warning(message, duration) {
    show(message, 'warning', duration)
  },
  info(message, duration) {
    show(message, 'info', duration)
  }
}
