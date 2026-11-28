<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACTIVE_YEAR, flash, partInsts, state, openSpecial } from '@/store'
import { shortDate } from '@/lib/dates'
import Icon from '@/components/Icon.vue'
import StudentsTab from '@/tabs/StudentsTab.vue'
import DatesTab from '@/tabs/DatesTab.vue'
import InstsTab from '@/tabs/InstsTab.vue'
import HoverTip from '@/components/HoverTip.vue'
import PlacementTab from '@/tabs/PlacementTab.vue'
import RunPanel from '@/components/RunPanel.vue'
import PlacementEntry from '@/components/PlacementEntry.vue'
import PlacementSummary from '@/components/PlacementSummary.vue'
import type { OfficeTab } from '@/store'

const yearOpen = ref(false)
const years = ['תשפ״ז', 'תשפ״ו', 'תשפ״ה']
const lq = ref('')
const fOpen = ref(false)
const filters = ref({ inst: [] as string[], cls: [] as string[], gender: [] as string[], st: [] as string[] })
const dateFilters = ref({ inst: [] as string[], st: [] as string[], upd: [] as string[] })
const instFilters = ref({ st: [] as string[], note: [] as string[] })
const activeFilters = computed(() => (state.tab === 'dates' ? dateFilters.value : state.tab === 'insts' ? instFilters.value : state.tab === 'placement' ? (state.plView === 'inst' ? state.plInstFilters : state.plView === 'date' ? state.plDateFilters : state.plFilters) : filters.value))
const fCount = computed(() => Object.values(activeFilters.value).filter(values => values.length).length)

const go = (t: OfficeTab) => { state.tab = t; lq.value = '' }
// placement is its own area: remember which tab to return to
const backTab = ref<OfficeTab>('students')
const openPlacement = () => { if (state.tab !== 'placement') backTab.value = state.tab; go('placement') }

// pie
const C = 2 * Math.PI * 44
const pie = computed(() => {
  const p = partInsts.value
  const tot = p.length || 1
  const rows = [
    { label: 'סיים', n: p.filter(i => i.status === 'done').length, color: '#52BE72' },
    { label: 'בתהליך', n: p.filter(i => i.status === 'progress').length, color: '#6F96FF' },
    { label: 'לא התחיל', n: p.filter(i => i.status === 'none').length, color: '#FF6482' },
  ]
  let acc = 0
  const segs = rows.filter(r => r.n > 0).map(r => {
    const len = (C * r.n) / tot
    const seg = { color: r.color, dash: (len - 1.5).toFixed(2) + ' ' + (C - len + 1.5).toFixed(2), off: (-acc).toFixed(2) }
    acc += len
    return seg
  })
  return { rows: rows.map(r => ({ ...r, pct: Math.round((r.n * 100) / tot) + '%' })), segs, total: p.length }
})

const specialsSorted = computed(() => state.specials.slice().sort((a, b) => (a.d < b.d ? -1 : 1)))

const hasConflicts = computed(() => partInsts.value.some(i => [...i.dates.bog, ...i.dates.tz].some(x => state.specials.some(s => s.d === x.d && s.quota === 0))))
const searchPh = computed(() => state.tab === 'students' ? 'חיפוש לפי שם, ת״ז, טלפון או מוסד…' : state.tab === 'placement' ? 'חיפוש לפי מוסד, שם תלמיד או ת״ז…' : 'חיפוש לפי שם מוסד או סמל…')

const tabRef = ref<{ exportData: () => boolean } | null>(null)
const doExport = () => {
  if (state.tab === 'placement' && !state.placement) return flash('יש להריץ את השיבוץ לפני הייצוא')
  const filtered = tabRef.value?.exportData()
  flash(filtered ? 'קובץ האקסל ירד מסונן — רק מה שמוצג כרגע במסך' : 'קובץ האקסל ירד למחשב')
}
</script>

<template>
  <div class="l-page">
    <div class="l-head">
    <div style="display: flex; flex-direction: column; gap: 6px; flex-shrink: 0">
      <h1 style="margin: 0; font-size: 30px; font-weight: 700">שלום, צוות הקבלה</h1>
      <div style="position: relative; display: flex; align-items: center; gap: 8px; font-size: 15px; color: #6D6E8D">
        <span>מסך בקרת ימי החשיפה, מציג נתונים עבור שנה פעילה -</span>
        <span style="position: relative">
          <button class="year-btn" :aria-expanded="yearOpen" aria-label="בחירת שנה" @click="yearOpen = !yearOpen">{{ state.year }}<Icon name="down" :size="14" :sw="2.2" /></button>
          <div v-if="yearOpen" class="pop" role="menu">
            <button v-for="(y, k) in years" :key="y" class="pop-item" role="menuitemradio" :aria-pressed="state.year === y" @click="state.year = y; yearOpen = false">
              <span>{{ y }}</span><span style="font-size: 12px; color: #6D6E8D">{{ k === 0 ? 'שנה פעילה' : '' }}</span>
            </button>
          </div>
        </span>
      </div>
    </div>
    <RunPanel v-if="state.tab === 'placement'" @export="doExport" />
    <PlacementEntry v-else @open="openPlacement" />
    </div>

    <div v-if="state.year !== ACTIVE_YEAR" class="banner banner-info" role="status">
      <Icon name="info" :size="20" :sw="2" style="color: #5D87FF; flex-shrink: 0; margin-top: 1px" />
      <span style="flex: 1">מוצגים נתוני שנת {{ state.year }}, שנה שהסתיימה. הנתונים לצפייה בלבד.</span>
      <button class="link-btn" @click="state.year = ACTIVE_YEAR">חזרה לשנה הפעילה</button>
    </div>

    <div class="l-body">
      <!-- side column -->
      <aside class="scroll l-aside">
        <section class="card" aria-labelledby="pie-t">
          <div class="card-h"><h2 id="pie-t" class="card-t">סטטוס בתי הספר השותפים</h2></div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 22px 24px">
            <div style="display: flex; flex-direction: column; gap: 12px; flex: 1">
              <div v-for="p in pie.rows" :key="p.label" style="display: flex; align-items: center; gap: 10px">
                <span class="legend-dot" :style="{ background: p.color }"></span>
                <span style="flex: 1; font-size: 15px">{{ p.label }}</span>
                <span class="num" style="font-size: 18px; font-weight: 700">{{ p.n }}</span>
                <span class="num" style="width: 44px; font-size: 12.5px; color: #6D6E8D">({{ p.pct }})</span>
              </div>
            </div>
            <div style="position: relative; width: 112px; height: 112px; flex-shrink: 0">
              <svg width="112" height="112" viewBox="0 0 112 112" role="img" :aria-label="pie.rows.map(r => r.label + ' ' + r.n).join(', ')">
                <circle cx="56" cy="56" r="44" fill="none" stroke="#EAEDEF" stroke-width="18" />
                <circle v-for="(g, k) in pie.segs" :key="k" cx="56" cy="56" r="44" fill="none" :stroke="g.color" stroke-width="18" :stroke-dasharray="g.dash" :stroke-dashoffset="g.off" transform="rotate(-90 56 56)" />
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center">
                <span style="font-size: 12px; color: #6D6E8D">סה״כ</span>
                <span class="num" style="font-size: 18px; font-weight: 700">{{ pie.total }}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="card" aria-labelledby="par-t">
          <div class="card-h"><h2 id="par-t" class="card-t">פרמטרים</h2></div>
          <div style="padding: 18px 24px 22px; display: flex; flex-direction: column; gap: 8px">
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
              <div class="field">
                <span class="lbl-row"><label class="lbl" for="quota-in">מכסה יומית</label><HoverTip text="מספר התלמידים המרבי ביום. חלה על כל יום שאינו תאריך מיוחד."><span class="info-tip" tabindex="0" aria-label="הסבר על המכסה היומית"><Icon name="info" :size="14" :sw="2" /></span></HoverTip></span>
                <input id="quota-in" class="input num" type="number" min="1" :value="state.quota" @change="state.quota = parseInt(($event.target as HTMLInputElement).value, 10) || 0" />
              </div>
              <div class="field">
                <span class="lbl-row"><label class="lbl" for="over-in">חריגה מותרת (%)</label><HoverTip text="השיבוץ רשאי לחרוג מהמכסה עד האחוז הזה, רק כדי לא לפצל קבוצה של מוסד. לא חל על תאריכים מיוחדים."><span class="info-tip" tabindex="0" aria-label="הסבר על החריגה המותרת"><Icon name="info" :size="14" :sw="2" /></span></HoverTip></span>
                <input id="over-in" class="input num" type="number" min="0" max="50" :value="state.overPct" @change="state.overPct = Math.max(0, parseInt(($event.target as HTMLInputElement).value, 10) || 0)" />
              </div>
            </div>
          </div>
        </section>

        <section class="card fill-card sp-card" aria-labelledby="sp-t">
          <div class="card-h">
            <h2 id="sp-t" class="card-t">תאריכים מיוחדים</h2>
            <span style="display: flex; gap: 2px">
              <button class="icon-btn" aria-label="פתיחת כל התאריכים המיוחדים" title="הצגה מורחבת" @click="state.modal = { type: 'specials' }"><Icon name="expand" :size="18" :sw="2" /></button>
              <button class="icon-btn" aria-label="הוספת תאריך מיוחד" @click="openSpecial(null)"><Icon name="plus" :size="20" :sw="2" /></button>
            </span>
          </div>
          <div class="fill-body scroll">
          <div class="tbl-head cols-sp" style="padding: 0 20px"><span>תאריך</span><span>תיאור</span><span>מכסה</span></div>
          <div v-for="sp in specialsSorted" :key="sp.d" class="tbl-row cols-sp" style="padding: 6px 20px; min-height: 52px">
            <span class="num">{{ shortDate(sp.d) }}</span>
            <span class="ell" :title="sp.desc">{{ sp.desc }}</span>
            <span>
              <HoverTip v-if="sp.quota === 0" text="יום חסום">
                <span class="chip chip-none" tabindex="0" aria-label="יום חסום" style="padding: 0 8px"><Icon name="ban" :size="15" :sw="2.2" /></span>
              </HoverTip>
              <span v-else class="chip chip-yellow">{{ sp.quota }}</span>
            </span>
          </div>
          <div v-if="!specialsSorted.length" style="padding: 24px; text-align: center; font-size: 14px; color: #6D6E8D; border-top: 1px solid #EAEDEF">לא הוגדרו תאריכים מיוחדים</div>
          </div>
        </section>
      </aside>

      <!-- main column -->
      <section class="l-main">
        <PlacementSummary v-if="state.tab === 'placement'" @open-filters="fOpen = true" />
        <div class="toolbar">
          <button v-if="state.tab === 'placement'" class="tool-btn" @click="go(backTab)"><Icon name="right" :size="18" :sw="2.2" />חזרה לנתוני הרישום</button>
          <div class="search">
            <Icon name="search" :size="18" :sw="2" />
            <input v-model="lq" type="search" aria-label="חיפוש" :placeholder="searchPh" />
          </div>
          <button v-if="state.tab !== 'placement' || state.placement" :class="'tool-btn' + (fOpen || fCount ? ' is-on' : '')" :aria-expanded="fOpen" @click="fOpen = !fOpen">
            <Icon name="filter" />סינון<span v-if="fCount" class="f-badge">{{ fCount }}</span>
          </button>
          <button class="tool-btn" aria-label="ייצוא לאקסל" title="ייצוא לאקסל" @click="doExport"><Icon name="download" :size="20" /></button>
          <div v-if="state.tab !== 'placement'" class="seg-tabs" role="tablist" aria-label="תצוגה" style="margin-right: 12px">
            <button class="seg-tab" role="tab" :aria-pressed="state.tab === 'students'" :aria-selected="state.tab === 'students'" @click="go('students')">תלמידים</button>
            <button class="seg-tab" role="tab" :aria-pressed="state.tab === 'dates'" :aria-selected="state.tab === 'dates'" @click="go('dates')">תאריכים<span v-if="hasConflicts" class="legend-dot" style="width: 8px; height: 8px; background: #FF1D47" aria-label="יש תאריכים חסומים"></span></button>
            <button class="seg-tab" role="tab" :aria-pressed="state.tab === 'insts'" :aria-selected="state.tab === 'insts'" @click="go('insts')">מוסדות</button>
          </div>
        </div>

        <StudentsTab v-if="state.tab === 'students'" ref="tabRef" :q="lq" :f-open="fOpen" :filters="filters" @clear="filters = { inst: [], cls: [], gender: [], st: [] }" />
        <DatesTab v-else-if="state.tab === 'dates'" ref="tabRef" :q="lq" :f-open="fOpen" :filters="dateFilters" @clear="dateFilters = { inst: [], st: [], upd: [] }" />
        <InstsTab v-else-if="state.tab === 'insts'" ref="tabRef" :q="lq" :f-open="fOpen" :filters="instFilters" @clear="instFilters = { st: [], note: [] }" />
        <PlacementTab v-else ref="tabRef" :q="lq" :f-open="fOpen" @open-filters="fOpen = true" />
      </section>
    </div>
  </div>
</template>
