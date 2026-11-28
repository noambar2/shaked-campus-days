<script setup lang="ts">
import { computed, ref } from 'vue'
import { countOf, partInsts, state } from '@/store'
import { GROUP_LABEL, dayName, full, officeTip, openRemoved, removedTip } from '@/lib/dates'
import Icon from '@/components/Icon.vue'
import WarnIcon from '@/components/WarnIcon.vue'
import DateChip from '@/components/DateChip.vue'
import MultiSelectDropdown from '@/components/MultiSelectDropdown.vue'
import SortableHeader from '@/components/SortableHeader.vue'
import HoverTip from '@/components/HoverTip.vue'
import RemovedChip from '@/components/RemovedChip.vue'
import { exportDates } from '@/lib/exportExcel'
import type { Group, Inst, PickedDate, RemovedDate } from '@/types'

type DateStatus = 'school' | 'office' | 'blocked'

const props = defineProps<{ q: string; fOpen: boolean; filters: { inst: string[]; st: string[]; upd: string[] } }>()
defineEmits<{ clear: [] }>()

const view = ref<'inst' | 'table'>('inst')
const GROUPS: Group[] = ['bog', 'tz']
const STATUS_LABEL: Record<DateStatus, string> = { school: 'נבחר ע״י בית הספר', office: 'נערך ע״י האוניברסיטה', blocked: 'תאריך חסום' }

const instFilterOptions = computed(() => partInsts.value.map(i => ({ value: i.id, label: i.name })))
const statusFilterOptions = [
  ...(Object.keys(STATUS_LABEL) as DateStatus[]).map(s => ({ value: s, label: STATUS_LABEL[s] })),
  { value: 'removed', label: 'הוסר ע״י האוניברסיטה' },
  { value: 'none', label: 'טרם נבחרו' },
]
const updFilterOptions = [
  { value: 'office', label: 'האוניברסיטה' },
  { value: 'school', label: 'בית הספר' },
  { value: 'none', label: 'טרם עודכן' },
]

const sortD = (a: PickedDate[]) => a.slice().sort((x, y) => (x.d < y.d ? -1 : 1))
const openEdit = (i: Inst, group: Group = 'bog') =>
  (state.modal = {
    type: 'dates',
    inst: i.id,
    group,
    mi: 0,
    draft: { bog: i.dates.bog.slice(), tz: i.dates.tz.slice() },
    removed: { bog: (i.removed?.bog ?? []).slice(), tz: (i.removed?.tz ?? []).slice() },
  })
const grayOf = (i: Inst, g: Group) => openRemoved(i.dates[g], i.removed?.[g] ?? [])
const specialOf = (d: string) => state.specials.find(s => s.d === d)
const dateStatus = (x: PickedDate): DateStatus => (specialOf(x.d)?.quota === 0 ? 'blocked' : x.by)
const updLabel = (i: Inst) => (i.upd ? (i.upd.by === 'office' ? 'האוניברסיטה' : 'בית הספר') : 'טרם עודכן')
const updChip = (i: Inst) => (i.upd ? (i.upd.by === 'office' ? 'chip chip-purple' : 'chip chip-blue') : 'chip chip-gray')

const insts = computed(() => {
  const q = props.q.trim()
  const f = props.filters
  return partInsts.value.filter(i =>
    (!q || (i.name + ' ' + i.code).includes(q)) &&
    (!f.inst.length || f.inst.includes(i.id)) &&
    (!f.upd.length || f.upd.includes(i.upd?.by ?? 'none')))
})
const stOn = (s: string) => !props.filters.st.length || props.filters.st.includes(s)
const datesOf = (i: Inst, g: Group) => sortD(i.dates[g]).filter(x => stOn(dateStatus(x)))
const grayShown = (i: Inst, g: Group) => (stOn('removed') ? grayOf(i, g) : [])
const noneShown = (i: Inst) => (stOn('none') ? GROUPS.filter(g => !i.dates[g].length && !grayOf(i, g).length) : [])
// With a status filter on, institutions without anything matching are hidden.
const instRows = computed(() => insts.value.filter(i => !props.filters.st.length || noneShown(i).length || GROUPS.some(g => datesOf(i, g).length || grayShown(i, g).length)))
const tableRows = computed(() =>
  insts.value
    .flatMap((i, idx) => {
      const rows: TableRow[] = GROUPS.flatMap(g => datesOf(i, g).map(x => ({ key: i.id + g + x.d, inst: i, order: idx, group: g, d: x.d, at: x.at, from: x.from, status: dateStatus(x) })))
      const removedRows: TableRow[] = GROUPS.flatMap(g => grayShown(i, g).map(x => ({ key: i.id + g + x.d + '-removed', inst: i, order: idx, group: g, d: x.d, status: null, removed: x })))
      const missing = noneShown(i)
      const empty = (group: Group | null): TableRow => ({ key: i.id + (group ?? '') + '-empty', inst: i, order: idx, group, d: '', status: null })
      // An institution with no dates at all gets a single placeholder row.
      return [...rows, ...removedRows, ...(missing.length === GROUPS.length ? [empty(null)] : missing.map(empty))]
    })
    .sort(compareRows),
)
const datedCount = computed(() => tableRows.value.filter(r => r.d && !r.removed).length)
defineExpose({
  exportData: () => {
    exportDates(instRows.value.map(i => ({ ...i, dates: { bog: datesOf(i, 'bog'), tz: datesOf(i, 'tz') } })))
    return !!props.q.trim() || Object.values(props.filters).some(v => v.length)
  },
})

type Row = { order: number; group: Group | null; d: string }
type TableRow = Row & { key: string; inst: Inst; at?: string; from?: string; status: DateStatus | null; removed?: RemovedDate }
type SortKey = 'inst' | 'd' | 'group'
const sortKey = ref<SortKey | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')
const groupIdx = (g: Group | null) => (g ? GROUPS.indexOf(g) : GROUPS.length)
const byKey: Record<SortKey, (a: Row, b: Row) => number> = {
  inst: (a, b) => a.order - b.order,
  d: (a, b) => a.d.localeCompare(b.d),
  group: (a, b) => groupIdx(a.group) - groupIdx(b.group),
}
const byDefault = (a: Row, b: Row) => byKey.inst(a, b) || byKey.d(a, b) || byKey.group(a, b)
function compareRows(a: Row, b: Row) {
  if (!sortKey.value) return byDefault(a, b)
  if (sortKey.value === 'd' && !a.d !== !b.d) return a.d ? -1 : 1
  const c = byKey[sortKey.value](a, b)
  return (sortDir.value === 'asc' ? c : -c) || byDefault(a, b)
}
const toggleSort = (key: SortKey) => {
  if (sortKey.value !== key) {
    sortKey.value = key
    sortDir.value = 'asc'
  } else if (sortDir.value === 'asc') sortDir.value = 'desc'
  else sortKey.value = null
}
const ariaSort = (key: SortKey) => (sortKey.value !== key ? 'none' : sortDir.value === 'asc' ? 'ascending' : 'descending')

const conflicts = computed(() => {
  const out: { text: string; inst: Inst; group: Group }[] = []
  partInsts.value.forEach(i => (['bog', 'tz'] as const).forEach(g => i.dates[g].forEach(x => {
    const sp = state.specials.find(s => s.d === x.d)
    if (sp && sp.quota === 0) out.push({ text: i.name + ' · ' + GROUP_LABEL[g] + ' · ' + full(x.d) + ' (' + sp.desc + ')', inst: i, group: g })
  })))
  return out
})
const conflictsOpen = ref(false)
</script>

<template>
  <div v-if="conflicts.length" class="banner banner-err" role="alert">
    <WarnIcon />
    <div style="flex: 1; display: flex; flex-direction: column; gap: 6px">
      <div style="display: flex; align-items: center; gap: 10px">
        <strong style="font-size: 14.5px">{{ conflicts.length === 1 ? 'תאריך אחד שנבחר נופל על יום חסום' : conflicts.length + ' תאריכים שנבחרו נופלים על ימים חסומים' }}</strong>
        <button class="link-btn" :aria-expanded="conflictsOpen" @click="conflictsOpen = !conflictsOpen">{{ conflictsOpen ? 'הסתרה' : 'הצגה' }}</button>
      </div>
      <template v-if="conflictsOpen">
        <div v-for="(c, k) in conflicts" :key="k" style="display: flex; align-items: center; gap: 10px; font-size: 14px"><span>{{ c.text }}</span><button class="link-btn" @click="openEdit(c.inst, c.group)">עריכת תאריכים</button></div>
      </template>
    </div>
  </div>
  <div v-if="fOpen" class="card" style="flex-shrink: 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 20px">
    <MultiSelectDropdown v-model="filters.inst" label="מוסד לימוד" :options="instFilterOptions" style="flex: 1.4 1 200px" />
    <MultiSelectDropdown v-model="filters.st" label="סטטוס תאריך" :options="statusFilterOptions" style="flex: 1 1 180px" />
    <MultiSelectDropdown v-model="filters.upd" label="עדכון אחרון" :options="updFilterOptions" style="flex: 1 1 170px" />
    <button class="btn btn-ghost" @click="$emit('clear')">ניקוי סינונים</button>
  </div>
  <div class="card fill-card">
    <div class="card-h" style="flex-shrink: 0">
      <h3 class="card-t">תאריכים שנבחרו ע״י המוסדות <span class="num" style="font-weight: 400; color: #6D6E8D">· {{ view === 'table' ? datedCount + ' תאריכים' : instRows.length === partInsts.length ? partInsts.length + ' מוסדות משתתפים' : instRows.length + ' מתוך ' + partInsts.length + ' מוסדות' }}</span></h3>
      <div style="display: flex; align-items: center; gap: 16px">
        <div style="display: flex; align-items: center; gap: 8px">
          <span class="date-chip legend-chip">נבחר ע״י בית הספר</span>
          <span class="date-chip legend-chip is-office"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>נערך ע״י האוניברסיטה</span>
          <span class="date-chip legend-chip is-blocked"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l10 18H2z" /></svg>תאריך חסום</span>
          <span class="date-chip legend-chip is-removed">הוסר ע״י האוניברסיטה</span>
        </div>
        <div class="seg-tabs" role="tablist" aria-label="תצוגת תאריכים" style="box-shadow: none; background: #F5F5F7">
          <button class="seg-tab" role="tab" :aria-pressed="view === 'inst'" :aria-selected="view === 'inst'" @click="view = 'inst'">מצומצם</button>
          <button class="seg-tab" role="tab" :aria-pressed="view === 'table'" :aria-selected="view === 'table'" @click="view = 'table'">טבלה</button>
        </div>
      </div>
    </div>
    <div v-if="view === 'inst'" class="fill-body scroll" role="table" aria-label="תאריכים לפי מוסד">
      <div class="tbl-head cols-dt" role="row"><span role="columnheader">מוסד</span><span role="columnheader">בוגרים</span><span role="columnheader">צעירים</span><span role="columnheader">עדכון אחרון</span><span role="columnheader" class="sr-only">פעולות</span></div>
      <div v-for="i in instRows" :key="i.id" class="tbl-row cols-dt" role="row" style="padding-top: 12px; padding-bottom: 12px; align-items: start">
        <div role="cell" style="display: flex; flex-direction: column; gap: 2px; padding-top: 3px"><span style="font-weight: 600">{{ i.name }}</span><span class="num" style="font-size: 12.5px; color: #6D6E8D">סמל {{ i.code }} · {{ countOf(i.id) }} תלמידים</span></div>
        <div v-for="g in GROUPS" :key="g" role="cell" class="dates-wrap">
          <DateChip v-for="x in datesOf(i, g)" :key="x.d" :d="x.d" :by="x.by" :from="x.from" show-by hover-tip />
          <RemovedChip v-for="x in grayShown(i, g)" :key="'r' + x.d" :removed="x" />
          <span v-if="!datesOf(i, g).length && !grayShown(i, g).length" style="font-size: 13px; color: #ACACBE; padding-top: 4px">{{ i.dates[g].length || grayOf(i, g).length ? 'אין תאריכים תואמים' : 'טרם נבחרו' }}</span>
        </div>
        <div role="cell" style="padding-top: 2px">
          <span :class="updChip(i)">{{ updLabel(i) }}</span>
          <div class="num" style="font-size: 12px; color: #6D6E8D; margin-top: 4px">{{ i.upd?.at }}</div>
        </div>
        <div role="cell" style="display: flex; justify-content: flex-end"><button class="icon-btn" :aria-label="'עריכת התאריכים של ' + i.name" @click="openEdit(i)"><Icon name="edit" :size="17" /></button></div>
      </div>
      <div v-if="!instRows.length" class="empty">אין מוסדות שתואמים לחיפוש או לסינון</div>
    </div>
    <div v-else class="fill-body scroll" role="table" aria-label="טבלת תאריכים">
      <div class="tbl-head cols-dtt" role="row">
        <span role="columnheader" :aria-sort="ariaSort('inst')"><SortableHeader label="מוסד" :active="sortKey === 'inst'" :direction="sortDir" @click="toggleSort('inst')" /></span>
        <span role="columnheader" :aria-sort="ariaSort('d')"><SortableHeader label="תאריך" :active="sortKey === 'd'" :direction="sortDir" @click="toggleSort('d')" /></span>
        <span role="columnheader" :aria-sort="ariaSort('group')"><SortableHeader label="קבוצה" :active="sortKey === 'group'" :direction="sortDir" @click="toggleSort('group')" /></span>
        <span role="columnheader" class="sr-only">פעולות</span>
      </div>
      <div v-for="r in tableRows" :key="r.key" class="tbl-row cols-dtt" role="row">
        <div role="cell" style="display: flex; align-items: baseline; gap: 8px; min-width: 0"><span class="ell" style="font-weight: 600">{{ r.inst.name }}</span><span class="num" style="flex-shrink: 0; font-size: 12.5px; color: #6D6E8D">סמל {{ r.inst.code }}</span></div>
        <div role="cell" style="display: flex; align-items: center; gap: 8px">
          <span v-if="!r.d" style="font-size: 13px; color: #ACACBE">טרם נבחרו</span>
          <template v-else><span class="num" :style="r.removed ? 'color: #ACACBE' : r.status === 'blocked' ? 'color: #FF1D47' : ''">{{ full(r.d) }}</span><span style="font-size: 12.5px; color: #6D6E8D">{{ dayName(r.d) }}</span></template>
          <HoverTip v-if="r.removed" :text="removedTip(r.removed)">
            <span class="date-mark is-removed" tabindex="0" :aria-label="removedTip(r.removed)"><Icon name="close" :size="15" :sw="2.2" /></span>
          </HoverTip>
          <HoverTip v-else-if="r.status === 'blocked'" :text="STATUS_LABEL.blocked + (specialOf(r.d)?.desc ? ' · ' + specialOf(r.d)?.desc : '')">
            <span class="date-mark is-blocked" tabindex="0" :aria-label="STATUS_LABEL.blocked"><Icon name="ban" :size="15" :sw="2.2" /></span>
          </HoverTip>
          <HoverTip v-else-if="r.status === 'office'" :text="officeTip(r)">
            <span class="date-mark is-office" tabindex="0" :aria-label="STATUS_LABEL.office"><Icon name="edit" :size="15" :sw="2.2" /></span>
          </HoverTip>
        </div>
        <span role="cell" :style="r.group ? '' : 'color: #ACACBE'">{{ r.group ? GROUP_LABEL[r.group] : '—' }}</span>
        <div role="cell" style="display: flex; justify-content: flex-end"><button class="icon-btn" :aria-label="'עריכת התאריכים של ' + r.inst.name" @click="openEdit(r.inst, r.group ?? 'bog')"><Icon name="edit" :size="17" /></button></div>
      </div>
      <div v-if="!tableRows.length" class="empty">אין תאריכים שתואמים לחיפוש או לסינון</div>
    </div>
  </div>
</template>
