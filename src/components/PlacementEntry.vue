<script setup lang="ts">
import { computed } from 'vue'
import { partInsts, placementStale, state } from '@/store'
import Icon from './Icon.vue'

defineEmits<{ open: [] }>()
const doneN = computed(() => partInsts.value.filter(i => i.status === 'done').length)
const sub = computed(() => {
  const r = state.placement
  if (!r) return doneN.value + ' מתוך ' + partInsts.value.length + ' מוסדות סיימו · טרם הורץ'
  return r.days.length + ' ימי הגעה · ' + r.placedCount + ' שובצו · ' + r.collected.length + ' ברשימת המתנה'
})
</script>

<template>
  <button class="place-entry" @click="$emit('open')">
    <span class="place-entry-ic"><Icon name="bus" :size="22" /></span>
    <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0; text-align: right">
      <span style="display: flex; align-items: center; gap: 8px">
        <strong style="font-size: 16px">שיבוץ לתאריכי הגעה</strong>
        <span v-if="placementStale" class="place-entry-tag">לא מעודכן</span>
        <span v-else-if="state.placement" class="place-entry-tag">הורץ {{ state.placement.runAt.split(' ')[0] }}</span>
      </span>
      <span class="ell" style="font-size: 13px; opacity: .9">{{ sub }}</span>
    </span>
    <Icon name="left" :size="20" :sw="2.2" style="margin-right: auto; flex-shrink: 0" />
  </button>
</template>
