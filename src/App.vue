<script setup lang="ts">
import { SCHOOL_ACTIVE, SCHOOL_NEW, state } from '@/store'
import Icon from '@/components/Icon.vue'
import OfficeView from '@/views/OfficeView.vue'
import SchoolView from '@/views/SchoolView.vue'
import StudentModal from '@/modals/StudentModal.vue'
import DqModal from '@/modals/DqModal.vue'
import DatesModal from '@/modals/DatesModal.vue'
import SpecialModal from '@/modals/SpecialModal.vue'
import NoteModal from '@/modals/NoteModal.vue'
import SpecialsModal from '@/modals/SpecialsModal.vue'
import AddInstsModal from '@/modals/AddInstsModal.vue'
import CopyYearModal from '@/modals/CopyYearModal.vue'

const setRole = (r: 'office' | 'school', schoolId?: string) => {
  state.role = r
  if (schoolId) state.schoolId = schoolId
  state.modal = null
}
const isSchool = (id: string) => state.role === 'school' && state.schoolId === id
</script>

<template>
  <div class="app" dir="rtl">
    <nav aria-label="תפריט המערכת" style="width: 52px; flex-shrink: 0; background: linear-gradient(to bottom, #5C6BF3 0%, #4389F7 100%); display: flex; flex-direction: column; align-items: center">
      <div style="height: 56px; width: 100%; display: flex; align-items: center; justify-content: center">
      </div>
      <button class="rail-btn" aria-label="בית"><Icon name="home" :size="22" :sw="1.7" /></button>
      <button class="rail-btn" aria-label="[מודול במערכת]"><Icon name="usersearch" :size="22" :sw="1.7" /></button>
      <button class="rail-btn" aria-label="[מודול במערכת]"><Icon name="msg" :size="22" :sw="1.7" /></button>
      <button class="rail-btn is-active" aria-label="ימי חשיפה בקמפוס" aria-current="page"><Icon name="people" :size="22" /></button>
      <button class="rail-btn" aria-label="[מודול במערכת]"><Icon name="cal" :size="22" :sw="1.7" /></button>
      <button class="rail-btn" aria-label="[מודול במערכת]"><Icon name="tasks" :size="22" :sw="1.7" /></button>
    </nav>

    <main style="flex-grow: 1; min-width: 0; display: flex; flex-direction: column">
      <header style="position: relative; z-index: 3; height: 56px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 40px 0 24px; background: linear-gradient(to left, #5C6BF3 0%, #4389F7 38%, #1FB5FB 78%, #00D9FF 100%); box-shadow: 0 4px 14px -6px rgba(0,0,0,.2)">
        <nav aria-label="פירורי לחם">
          <ol style="list-style: none; margin: 0; padding: 0; display: flex; align-items: center; gap: 10px; font-size: 15px; color: #fff">
            <li><button class="crumb-link">תוכניות לבתי ספר</button></li>
            <li aria-hidden="true" style="display: flex"><Icon name="left" :size="14" :sw="2.2" /></li>
            <li><span style="font-weight: 600">ימי חשיפה בקמפוס</span></li>
          </ol>
        </nav>
        <div class="role-seg" role="group" aria-label="תצוגה כ">
          <span class="role-lbl">תצוגה כ:</span>
          <button class="role-btn" :aria-pressed="isSchool(SCHOOL_NEW)" title="בית ספר שעוד לא התחיל את הרישום" @click="setRole('school', SCHOOL_NEW)">בית ספר חדש</button>
          <button class="role-btn" :aria-pressed="isSchool(SCHOOL_ACTIVE)" title="בית ספר באמצע הרישום או אחריו" @click="setRole('school', SCHOOL_ACTIVE)">בית ספר</button>
          <button class="role-btn" :aria-pressed="state.role === 'office'" @click="setRole('office')">צוות הקבלה</button>
        </div>
      </header>

      <div class="scroll page-scroll">
        <OfficeView v-if="state.role === 'office'" />
        <SchoolView v-else :key="state.schoolId" />
      </div>
    </main>

    <StudentModal v-if="state.modal?.type === 'student'" />
    <DqModal v-if="state.modal?.type === 'dq'" />
    <DatesModal v-if="state.modal?.type === 'dates'" />
    <SpecialModal v-if="state.modal?.type === 'special'" />
    <NoteModal v-if="state.modal?.type === 'note'" />
    <SpecialsModal v-if="state.modal?.type === 'specials'" />
    <AddInstsModal v-if="state.modal?.type === 'addInsts'" />
    <CopyYearModal v-if="state.modal?.type === 'copyYear'" />

    <div v-if="state.toast" class="toast" role="status"><Icon name="check" :size="18" :sw="2.6" style="color: #69C600" />{{ state.toast }}</div>
  </div>
</template>
