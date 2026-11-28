<script setup lang="ts">
import { computed, ref } from 'vue'
import { closeModal, deleteSpecial, flash, state, type Modal } from '@/store'
import ModalBox from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'

const m = computed(() => state.modal as Extract<Modal, { type: 'special' }>)
const d = computed(() => m.value.draft)
const affected = computed(() => d.value.d && d.value.mode === 'block' ? state.insts.filter(i => [...i.dates.bog, ...i.dates.tz].some(x => x.d === d.value.d)).map(i => i.name) : [])
const save = () => {
  const x = d.value
  const err = (msg: string) => (m.value.err = msg)
  if (!x.d) return err('יש לבחור תאריך')
  if (!x.desc.trim()) return err('יש להוסיף תיאור')
  if (state.specials.some(s => s.d === x.d && s.d !== m.value.orig)) return err('לתאריך הזה כבר מוגדרת הגבלה')
  let qv = 0
  if (x.mode === 'limit') {
    qv = parseInt(x.q, 10)
    if (!(qv > 0)) return err('יש להזין מכסה גדולה מ-0')
    if (qv >= state.quota) return err('המכסה צריכה להיות נמוכה מהמכסה הרגילה (' + state.quota + ')')
  }
  const orig = m.value.orig
  state.specials = [...state.specials.filter(s => s.d !== orig), { d: x.d, desc: x.desc.trim(), quota: qv }]
  closeModal()
  flash(orig ? 'התאריך המיוחד עודכן' : 'התאריך המיוחד נוסף')
}
const confirmDel = ref(false)
const remove = () => {
  deleteSpecial(m.value.orig!)
  closeModal()
}
</script>
<template>
  <ModalBox :title="m.orig ? 'עריכת תאריך מיוחד' : 'הוספת תאריך מיוחד'" :width="540" @input="m.err = ''">
    <div style="display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 16px">
      <div class="field"><label class="lbl" for="sp-d">תאריך *</label><input id="sp-d" v-model="d.d" class="input num" type="date" /></div>
      <div class="field"><label class="lbl" for="sp-desc">תיאור *</label><input id="sp-desc" v-model="d.desc" class="input" placeholder="לדוגמה: יום עיון לצוות" /></div>
    </div>
    <div class="field">
      <span class="lbl">סוג ההגבלה</span>
      <div style="display: flex; gap: 10px">
        <button class="mode-btn" :aria-pressed="d.mode === 'block'" @click="d.mode = 'block'"><span style="font-size: 14.5px; font-weight: 700">חסימה מלאה</span><span style="font-size: 12.5px; color: #6D6E8D">אף תלמיד לא יוכל להגיע</span></button>
        <button class="mode-btn" :aria-pressed="d.mode === 'limit'" @click="d.mode = 'limit'"><span style="font-size: 14.5px; font-weight: 700">הגבלת מכסה</span><span class="num" style="font-size: 12.5px; color: #6D6E8D">פחות מ-{{ state.quota }} תלמידים</span></button>
      </div>
    </div>
    <div v-if="d.mode === 'limit'" class="field" style="width: 220px"><label class="lbl" for="sp-q">מכסה לאותו יום *</label><input id="sp-q" v-model="d.q" class="input num" type="number" min="1" /></div>
    <div v-if="affected.length" class="banner banner-err" style="font-size: 13.5px; padding: 10px 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="#FF1D47" aria-hidden="true" style="flex-shrink: 0; margin-top: 2px"><path d="M12 3l10 18H2z" /></svg><span>מוסדות שכבר בחרו את התאריך הזה: {{ affected.join(', ') }}. אחרי השמירה יופיעו אצלכם כהתראה בלשונית התאריכים.</span></div>
    <span v-if="m.err" role="alert" style="font-size: 13.5px; color: #FF1D47">{{ m.err }}</span>
    <template #footer>
      <template v-if="confirmDel">
        <span style="font-size: 14.5px; font-weight: 600">למחוק את התאריך המיוחד?</span>
        <button class="btn btn-danger" style="margin-inline-start: auto" @click="remove">מחיקה</button><button class="btn btn-ghost" @click="confirmDel = false">ביטול</button>
      </template>
      <template v-else>
      <button class="btn btn-primary" @click="save">שמירה</button><button class="btn btn-ghost" @click="closeModal">ביטול</button>
      <button v-if="m.orig" class="btn btn-ghost" style="margin-inline-start: auto; color: #FF1D47" @click="confirmDel = true"><Icon name="trash" :size="16" />מחיקת התאריך</button>
      </template>
    </template>
  </ModalBox>
</template>
