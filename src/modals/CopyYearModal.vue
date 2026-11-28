<script setup lang="ts">
import { closeModal, copyPrevYear, flash, prevYearChanges, state } from '@/store'
import { PREV_YEAR } from '@/data/mock'
import ModalBox from '@/components/Modal.vue'

const save = () => {
  const n = copyPrevYear()
  closeModal()
  flash(n === 1 ? 'מוסד אחד סומן כמשתתף' : n + ' מוסדות סומנו כמשתתפים')
}
</script>
<template>
  <ModalBox title="העתקה משנה קודמת" :sub="'המוסדות שהשתתפו ב' + PREV_YEAR + ' יסומנו כמשתתפים ב' + state.year" :width="520" style="display: flex; flex-direction: column; gap: 12px">
    <template v-if="prevYearChanges.length">
      <span class="lbl">{{ prevYearChanges.length === 1 ? 'מוסד אחד ישתנה:' : prevYearChanges.length + ' מוסדות ישתנו:' }}</span>
      <div style="display: flex; flex-direction: column; border: 1px solid #EAEDEF; border-radius: 10px">
        <div v-for="(c, k) in prevYearChanges" :key="c.code" :style="'display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 14px; font-size: 14px' + (k ? '; border-top: 1px solid #EAEDEF' : '')">
          <span style="flex: 1; font-weight: 600">{{ c.name }}</span>
          <span class="num" style="font-size: 12.5px; color: #6D6E8D">סמל {{ c.code }}</span>
          <span :class="c.isNew ? 'chip chip-blue' : 'chip chip-gray'">{{ c.isNew ? 'יתווסף לרשימה' : 'יסומן כמשתתף' }}</span>
        </div>
      </div>
      <span style="font-size: 13px; color: #6D6E8D">מוסדות שכבר משתתפים לא ישתנו.</span>
    </template>
    <p v-else style="margin: 0; font-size: 14px; color: #6D6E8D">כל המוסדות שהשתתפו ב{{ PREV_YEAR }} כבר משתתפים השנה.</p>
    <template #footer>
      <button class="btn btn-primary" :disabled="!prevYearChanges.length" @click="save">העתקה</button>
      <button class="btn btn-ghost" @click="closeModal">ביטול</button>
    </template>
  </ModalBox>
</template>
