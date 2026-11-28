<script setup lang="ts">
import { computed } from 'vue'
import { OFFICE_NAME, closeModal, flash, instById, state, type Modal } from '@/store'
import ModalBox from '@/components/Modal.vue'

const m = computed(() => state.modal as Extract<Modal, { type: 'dq' }>)
const stu = computed(() => state.students.find(s => s.key === m.value.key))
const confirm = () => {
  if (!m.value.reason || !stu.value) return
  stu.value.dq = { reason: m.value.reason, note: m.value.note, by: 'office', byName: OFFICE_NAME, at: '10.11.2026' }
  closeModal()
  flash('התלמיד הוצא מהזכאות')
}
</script>
<template>
  <ModalBox title="הוצאת תלמיד מהזכאות" :sub="stu ? stu.fn + ' ' + stu.ln + ' · ת״ז ' + stu.tz + ' · ' + instById[stu.inst]?.name : ''" :width="520">
    <span style="font-size: 14px; line-height: 1.6">התלמיד יישאר ברשימה ויסומן כ״הוצא מהזכאות ע״י האוניברסיטה״. המוסד יראה את הסימון ואת הסיבה, ולא יוכל לערוך את התלמיד. אפשר להחזירו לזכאות בכל שלב.</span>
    <div class="field"><label class="lbl" for="dq-r">סיבת ההוצאה מהזכאות *</label>
      <select id="dq-r" v-model="m.reason" class="select"><option value="">בחירת סיבה</option><option>לא תלמיד/ה יא או יב</option><option>רשום במוסד אחר (כפילות)</option><option>פרטים שגויים שלא ניתן לאמת</option><option>אחר</option></select></div>
    <div class="field"><label class="lbl" for="dq-n">פירוט</label><textarea id="dq-n" v-model="m.note" class="textarea" rows="3"></textarea></div>
    <template #footer><button class="btn btn-danger" :disabled="!m.reason" :style="!m.reason ? 'opacity: .45; cursor: not-allowed' : ''" @click="confirm">הוצאה מהזכאות</button><button class="btn btn-ghost" @click="closeModal">ביטול</button></template>
  </ModalBox>
</template>
