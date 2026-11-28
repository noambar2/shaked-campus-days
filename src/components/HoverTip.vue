<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { appRect } from '@/lib/anchor'

const props = defineProps<{ text?: string }>()

const GAP = 8
const anchor = ref<HTMLElement | null>(null)
const tip = ref<HTMLElement | null>(null)
const shown = ref(false)
const below = ref(false)
const tipStyle = ref<Record<string, string>>({})

const hide = () => {
  shown.value = false
  window.removeEventListener('scroll', hide, true)
}

const show = async () => {
  if (!props.text || !anchor.value) return
  shown.value = true
  tipStyle.value = { visibility: 'hidden' }
  await nextTick()
  if (!shown.value || !anchor.value || !tip.value) return

  const rect = appRect(anchor.value)
  const width = tip.value.offsetWidth
  const height = tip.value.offsetHeight
  const center = rect.left + rect.width / 2
  const left = Math.max(8, Math.min(center - width / 2, rect.viewportWidth - width - 8))
  below.value = rect.top - height - GAP < 8
  tipStyle.value = {
    left: left + 'px',
    top: (below.value ? rect.bottom + GAP : rect.top - height - GAP) + 'px',
    '--arrow-left': center - left + 'px',
  }
  window.addEventListener('scroll', hide, true)
}

onBeforeUnmount(hide)
</script>

<template>
  <span ref="anchor" class="hover-tip-anchor" @mouseenter="show" @mouseleave="hide" @focusin="show" @focusout="hide"><slot /></span>
  <Teleport to=".app" defer>
    <div v-if="shown" ref="tip" class="hover-tip" :class="{ 'is-below': below }" role="tooltip" :style="tipStyle">{{ text }}</div>
  </Teleport>
</template>

<style scoped>
.hover-tip-anchor {
  display: inline-flex;
}

.hover-tip {
  position: fixed;
  z-index: 70;
  width: max-content;
  max-width: 280px;
  padding: 10px 12px;
  border: 1px solid #EAEDEF;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(28, 38, 74, .16), 0 2px 6px rgba(28, 38, 74, .06);
  color: #2F305C;
  font-size: 13px;
  line-height: 1.55;
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
  pointer-events: none;
}

.hover-tip::after {
  content: "";
  position: absolute;
  bottom: -5px;
  left: var(--arrow-left);
  width: 8px;
  height: 8px;
  border-right: 1px solid #EAEDEF;
  border-bottom: 1px solid #EAEDEF;
  background: #fff;
  transform: translateX(-50%) rotate(45deg);
}

.hover-tip.is-below::after {
  top: -5px;
  bottom: auto;
  border: 0;
  border-top: 1px solid #EAEDEF;
  border-left: 1px solid #EAEDEF;
}
</style>
