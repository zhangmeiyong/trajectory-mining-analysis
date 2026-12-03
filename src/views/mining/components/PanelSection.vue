<template>
  <section class="panel" :class="{ 'panel-flush': flush }">
    <header class="panel-header">
      <div class="panel-title-wrap">
        <span class="section-symbol" aria-hidden="true"></span>
        <div><h2>{{ title }}</h2><p v-if="subtitle">{{ subtitle }}</p></div>
      </div>
      <div class="panel-actions"><slot name="actions"></slot></div>
    </header>
    <div :class="flush ? 'panel-flush-body' : 'panel-body'"><slot></slot></div>
  </section>
</template>
<script>
export default { name: 'PanelSection', props: { title: String, subtitle: String, flush: Boolean } }
</script>
