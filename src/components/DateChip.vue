<script setup lang="ts">
import { computed } from 'vue'
import { state } from '@/store'
import { dayLabel, full, officeTip } from '@/lib/dates'
import HoverTip from '@/components/HoverTip.vue'

const props = defineProps<{ d: string; by?: 'school' | 'office'; from?: string; showBy?: boolean; removable?: boolean; hoverTip?: boolean }>()
defineEmits<{ remove: [] }>()

const info = computed(() => {
  const sp = state.specials.find(s => s.d === props.d)
  const blocked = !!sp && sp.quota === 0
  const isL = props.by === 'office' && !!props.showBy
  let title = full(props.d)
  if (blocked) title += ' · חסום: ' + sp!.desc
  else if (sp) title += ' · מכסה מוגבלת (' + sp.quota + '): ' + sp.desc
  if (isL) title += ' · ' + officeTip({ from: props.from })
  return { blocked, isL: isL && !blocked, title, cls: 'date-chip' + (blocked ? ' is-blocked' : isL ? ' is-office' : '') }
})
</script>
<template>
  <HoverTip v-if="hoverTip" :text="info.title">
    <span :class="info.cls" tabindex="0">
      <svg v-if="info.blocked" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-label="חסום"><path d="M12 3l10 18H2z" /></svg>
      <svg v-if="info.isL" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-label="נערך ע״י האוניברסיטה"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
      {{ dayLabel(d) }}
    </span>
  </HoverTip>
  <span v-else :class="info.cls" :title="info.title">
    <svg v-if="info.blocked" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-label="חסום"><path d="M12 3l10 18H2z" /></svg>
    <svg v-if="info.isL" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-label="נערך ע״י האוניברסיטה"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
    {{ dayLabel(d) }}
    <button v-if="removable" class="x" :aria-label="'הסרת ' + full(d)" @click="$emit('remove')">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  </span>
</template>
