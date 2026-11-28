<script setup lang="ts">
import { computed } from 'vue'
import { partInsts, placementStale, runPlacementWithFeedback as run, showPlacedStudents, showPlacementDates, showPlacementInsts, state } from '@/store'
import { LOW_USE_PCT, isSplit, usePct } from '@/lib/placement'
import Icon from '@/components/Icon.vue'

const emit = defineEmits<{ openFilters: [] }>()

const res = computed(() => state.placement)
const pickedDateCount = computed(() => new Set(partInsts.value.filter(i => i.status === 'done').flatMap(i => [...i.dates.bog, ...i.dates.tz].map(x => x.d))).size)
const kpi = computed(() => {
  const r = res.value!
  const cap = r.days.reduce((a, d) => a + d.capacity, 0)
  return {
    days: r.days.length,
    placed: r.placedCount,
    total: r.totalCount,
    insts: partInsts.value.filter(i => r.byInst[i.id]).length,
    instsTotal: partInsts.value.length,
    use: cap ? Math.round((r.placedCount * 100) / cap) : 0,
    low: r.days.filter(d => usePct(d) < LOW_USE_PCT).length,
    over: r.days.filter(d => d.total > d.capacity).length,
    split: partInsts.value.filter(i => isSplit(r, i.id)).length,
    collected: r.collected.length,
  }
})

const toDates = (use: string[] = []) => {
  showPlacementDates(use.length ? { use } : {})
  if (use.length) emit('openFilters')
}
const toInsts = (splitOnly = false) => {
  showPlacementInsts(splitOnly ? { split: ['yes'] } : {})
  if (splitOnly) emit('openFilters')
}
const toStudents = (f: Parameters<typeof showPlacedStudents>[0]) => {
  showPlacedStudents(f)
  emit('openFilters')
}

const items = computed(() => [
  { lbl: 'ימי הגעה לקמפוס', v: kpi.value.days, s: 'מתוך ' + pickedDateCount.value + ' תאריכים שהמוסדות בחרו', go: () => toDates() },
  { lbl: 'תלמידים ששובצו', v: kpi.value.placed, s: 'מתוך ' + kpi.value.total + ' תלמידים רשומים', go: () => toStudents({ group: ['bog', 'tz'] }) },
  { lbl: 'מוסדות ששובצו', v: kpi.value.insts, s: 'מתוך ' + kpi.value.instsTotal + ' מוסדות משתתפים', go: () => toInsts() },
  { lbl: 'ניצול מכסה', v: kpi.value.use + '%', s: 'ממוצע בימי ההגעה', go: () => toDates() },
  { lbl: 'ימים בניצול נמוך', v: kpi.value.low, s: 'מתחת ל-' + LOW_USE_PCT + '% מהמכסה', go: () => toDates(['low']), warn: kpi.value.low > 0 },
  { lbl: 'ימים בחריגה', v: kpi.value.over, s: 'מעל המכסה, עד ' + state.overPct + '%', go: () => toDates(['over']), warn: kpi.value.over > 0 },
  { lbl: 'מוסדות מפוצלים', v: kpi.value.split, s: 'אותה קבוצה ביותר מתאריך אחד', go: () => toInsts(true) },
  { lbl: 'רשימת המתנה', v: kpi.value.collected, s: 'תלמידים שלא נמצא להם תאריך', go: () => toStudents({ group: ['collect'] }), warn: kpi.value.collected > 0 },
])
</script>

<template>
  <div v-if="res && placementStale" class="banner banner-err" role="alert" style="flex-shrink: 0">
    <Icon name="info" :size="20" :sw="2" style="color: #FF1D47; flex-shrink: 0; margin-top: 1px" />
    <span style="flex: 1">הנתונים השתנו מאז ההרצה האחרונה (תלמידים, תאריכים או מכסות). התוצאות שמוצגות לא מעודכנות.</span>
    <button class="link-btn" @click="run">הרצה מחדש</button>
  </div>

  <div v-if="res" class="kpi-wrap">
    <div v-if="state.plKpiOpen" class="kpis">
      <button v-for="k in items" :key="k.lbl" :class="'kpi' + (k.warn ? ' is-warn' : '')" @click="k.go"><span class="lbl">{{ k.lbl }}</span><span class="kpi-v">{{ k.v }}</span><span class="kpi-s">{{ k.s }}</span></button>
    </div>
    <div v-else class="kpi-mini">
      <button v-for="k in items" :key="k.lbl" :class="'kpi-mini-item' + (k.warn ? ' is-warn' : '')" :title="k.s" @click="k.go"><strong class="num">{{ k.v }}</strong>{{ k.lbl }}</button>
    </div>
    <button class="icon-btn kpi-toggle" :aria-expanded="state.plKpiOpen" :aria-label="state.plKpiOpen ? 'צמצום הנתונים' : 'הרחבת הנתונים'" :title="state.plKpiOpen ? 'צמצום' : 'הרחבה'" @click="state.plKpiOpen = !state.plKpiOpen">
      <Icon name="down" :size="18" :sw="2" :class="'chev' + (state.plKpiOpen ? ' is-open' : '')" />
    </button>
  </div>
</template>
