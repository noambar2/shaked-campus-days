<script setup lang="ts">
import { computed, onBeforeUnmount, reactive } from 'vue'
import { flash, openSpecial, state } from '@/store'
import { dayName, full } from '@/lib/dates'
import ModalBox from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'
import HoverTip from '@/components/HoverTip.vue'

const rows = computed(() =>
  state.specials
    .slice()
    .sort((a, b) => (a.d < b.d ? -1 : 1))
    .map(s => ({ ...s, insts: state.insts.filter(i => i.part && [...i.dates.bog, ...i.dates.tz].some(x => x.d === s.d)).map(i => i.name) })),
)
const blockedN = computed(() => state.specials.filter(s => s.quota === 0).length)
// Deletions are applied only when the popup closes, so they can be restored until then.
const pending = reactive(new Set<string>())
onBeforeUnmount(() => {
  if (!pending.size) return
  state.specials = state.specials.filter(s => !pending.has(s.d))
  flash(pending.size === 1 ? 'התאריך המיוחד נמחק' : pending.size + ' תאריכים מיוחדים נמחקו')
})
</script>

<template>
  <ModalBox title="תאריכים מיוחדים" :sub="rows.length + ' תאריכים · ' + blockedN + ' חסומים · ' + (rows.length - blockedN) + ' במכסה מוגבלת'" :width="860" style="padding-top: 0; padding-bottom: 24px">
    <div class="mini-tbl sp-tbl" role="table" aria-label="תאריכים מיוחדים">
      <div class="tbl-head cols-spl" role="row"><span role="columnheader">תאריך</span><span role="columnheader">תיאור</span><span role="columnheader">מכסה</span><span role="columnheader">מוסדות שבחרו את היום</span><span role="columnheader" class="sr-only">פעולות</span></div>
      <div class="sp-body">
      <div v-for="sp in rows" :key="sp.d" class="tbl-row cols-spl" :class="{ 'is-pending': pending.has(sp.d) }" role="row">
        <span role="cell" style="display: flex; flex-direction: column"><span class="num" style="font-weight: 600">{{ full(sp.d) }}</span><span style="font-size: 12px; color: #6D6E8D">{{ dayName(sp.d) }}</span></span>
        <span role="cell">{{ sp.desc }}</span>
        <span role="cell">
          <HoverTip v-if="sp.quota === 0" text="יום חסום">
            <span class="chip chip-none" tabindex="0" aria-label="יום חסום" style="padding: 0 8px"><Icon name="ban" :size="15" :sw="2.2" /></span>
          </HoverTip>
          <span v-else class="chip chip-yellow">{{ sp.quota }}</span>
        </span>
        <span role="cell" :style="{ fontSize: '13px', color: sp.insts.length && sp.quota === 0 ? '#FF1D47' : '#6D6E8D' }">{{ sp.insts.length ? sp.insts.join(', ') : '—' }}</span>
        <span role="cell" style="display: flex; justify-content: flex-end">
          <button v-if="pending.has(sp.d)" class="link-btn restore-btn" :aria-label="'שחזור ' + full(sp.d)" @click="pending.delete(sp.d)"><Icon name="undo" :size="15" :sw="2.2" />שחזור</button>
          <template v-else>
          <button class="icon-btn" :aria-label="'עריכת ' + full(sp.d)" @click="openSpecial(sp.d, true)"><Icon name="edit" :size="17" /></button>
          <button class="icon-btn is-danger" :aria-label="'מחיקת ' + full(sp.d)" @click="pending.add(sp.d)"><Icon name="trash" :size="17" /></button>
          </template>
        </span>
      </div>
      <div v-if="!rows.length" class="empty">לא הוגדרו תאריכים מיוחדים</div>
      </div>
    </div>
    <template #actions>
      <button class="btn btn-primary btn-sm" @click="openSpecial(null, true)"><Icon name="plus" :size="16" :sw="2.2" />הוספת תאריך מיוחד</button>
    </template>
  </ModalBox>
</template>

<style scoped>
.sp-tbl { display: flex; flex-direction: column; min-height: 0; overflow: hidden }
.sp-body { flex: 1 1 auto; min-height: 0; overflow-y: auto }
.is-pending > :not(:last-child) { opacity: .45; text-decoration: line-through }
.restore-btn { display: inline-flex; align-items: center; gap: 4px; font-size: 13px }
</style>
