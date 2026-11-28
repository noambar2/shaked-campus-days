<script setup lang="ts">
import { computed } from 'vue'
import { partInsts, runPlacementWithFeedback, state } from '@/store'
import Icon from './Icon.vue'

defineEmits<{ export: [] }>()
const notDone = computed(() => partInsts.value.filter(i => i.status !== 'done'))
const doneN = computed(() => partInsts.value.length - notDone.value.length)
const res = computed(() => state.placement)
// Two lines only, so the panel keeps the same height as the entry button it replaces.
const sub = computed(() => {
  const last = res.value ? 'הרצה אחרונה: ' + res.value.runAt + ' · ' : ''
  return last + (notDone.value.length ? 'טרם סיימו: ' + notDone.value.map(i => i.name).join(', ') + ' · לא ייכללו בשיבוץ' : 'כל המוסדות סיימו. אפשר להריץ את השיבוץ.')
})
</script>

<template>
  <section class="card run-panel">
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
      <strong class="ell" style="font-size: 14.5px">{{ doneN }} מתוך {{ partInsts.length }} מוסדות סיימו את הרישום</strong>
      <span class="ell num" style="font-size: 12.5px; color: #6D6E8D" :title="sub">{{ sub }}</span>
    </div>
    <div style="display: flex; gap: 8px; flex-shrink: 0">
      <button v-if="res" class="btn btn-ghost btn-sm" @click="$emit('export')"><Icon name="download" :size="16" />ייצוא לאקסל</button>
      <button class="btn btn-primary btn-sm" :disabled="state.placementRunning" @click="runPlacementWithFeedback"><Icon :name="res ? 'refresh' : 'play'" :size="16" :sw="2" />{{ state.placementRunning ? 'מריץ שיבוץ…' : res ? 'הרצה מחדש' : notDone.length ? 'הרצת שיבוץ בכל זאת' : 'הרצת שיבוץ' }}</button>
    </div>
  </section>
</template>
