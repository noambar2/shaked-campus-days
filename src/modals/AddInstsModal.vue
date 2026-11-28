<script setup lang="ts">
import { computed } from 'vue'
import { addInstitutions, addableInsts, closeModal, flash, state, type Modal } from '@/store'
import ModalBox from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'

const m = computed(() => state.modal as Extract<Modal, { type: 'addInsts' }>)
const visible = computed(() => addableInsts.value.filter(c => !m.value.q.trim() || (c.name + ' ' + c.code).includes(m.value.q.trim())))
const toggle = (code: string) => (m.value.sel = m.value.sel.includes(code) ? m.value.sel.filter(c => c !== code) : [...m.value.sel, code])
const save = () => {
  const n = m.value.sel.length
  addInstitutions(m.value.sel)
  closeModal()
  flash(n === 1 ? 'מוסד אחד נוסף לימי החשיפה ' + state.year : n + ' מוסדות נוספו לימי החשיפה ' + state.year)
}
</script>
<template>
  <ModalBox title="הוספת מוסדות" :sub="'המוסדות שייבחרו יתווספו כמשתתפים בימי החשיפה ' + state.year" :width="520" style="display: flex; flex-direction: column; gap: 12px">
    <label class="search" style="flex: none">
      <Icon name="search" />
      <input v-model="m.q" type="search" placeholder="חיפוש לפי שם מוסד או סמל…" aria-label="חיפוש מוסד" style="border-color: #EAEDEF" />
    </label>
    <div class="add-list" role="group" aria-label="מוסדות שאפשר להוסיף">
      <label v-for="c in visible" :key="c.code" class="add-opt">
        <input type="checkbox" :checked="m.sel.includes(c.code)" @change="toggle(c.code)" />
        <span style="flex: 1; font-weight: 600">{{ c.name }}</span>
        <span class="num" style="font-size: 12.5px; color: #6D6E8D">סמל {{ c.code }}</span>
      </label>
      <div v-if="!visible.length" style="padding: 24px 8px; text-align: center; color: #6D6E8D; font-size: 13.5px">{{ addableInsts.length ? 'לא נמצאו מוסדות' : 'כל מוסדות המחוז כבר ברשימה' }}</div>
    </div>
    <template #footer>
      <button class="btn btn-primary" :disabled="!m.sel.length" @click="save">{{ m.sel.length > 1 ? 'הוספת ' + m.sel.length + ' מוסדות' : 'הוספת מוסד' }}</button>
      <button class="btn btn-ghost" @click="closeModal">ביטול</button>
    </template>
  </ModalBox>
</template>

<style scoped>
.add-list {
  display: flex;
  flex-direction: column;
  max-height: 320px;
  overflow-y: auto;
  border: 1px solid #EAEDEF;
  border-radius: 10px;
  padding: 4px;
}

.add-opt {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.add-opt:hover {
  background: #F5F7FF;
}

.add-opt input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: #5D87FF;
}
</style>
