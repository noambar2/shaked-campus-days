<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '@/components/Icon.vue'

interface Option {
  value: string
  label: string
}

const props = withDefaults(defineProps<{
  label: string
  modelValue: string[]
  options: Option[]
}>(), {})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const root = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)
const query = ref('')

const visibleOptions = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('he')
  return props.options.filter(option => option.label.toLocaleLowerCase('he').includes(search))
})

const allVisibleSelected = computed(() =>
  visibleOptions.value.length > 0 && visibleOptions.value.every(option => props.modelValue.includes(option.value)),
)

const selectedSummary = computed(() => {
  if (!props.modelValue.length) return 'הכל'
  if (props.modelValue.length === 1) {
    return props.options.find(option => option.value === props.modelValue[0])?.label || 'פריט אחד'
  }
  return `${props.modelValue.length} נבחרו`
})

const close = () => {
  isOpen.value = false
  query.value = ''
}

const toggleOpen = async () => {
  if (isOpen.value) {
    close()
    return
  }
  isOpen.value = true
  await nextTick()
  searchInput.value?.focus()
}

const toggleOption = (value: string) => {
  const selected = new Set(props.modelValue)
  if (selected.has(value)) selected.delete(value)
  else selected.add(value)
  emit('update:modelValue', [...selected])
}

const toggleVisible = () => {
  const selected = new Set(props.modelValue)
  visibleOptions.value.forEach(option => {
    if (allVisibleSelected.value) selected.delete(option.value)
    else selected.add(option.value)
  })
  emit('update:modelValue', [...selected])
}

const clearSelection = () => emit('update:modelValue', [])

const onDocumentPointerDown = (event: PointerEvent) => {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close()
}

const onDocumentKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) close()
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onDocumentKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeyDown)
})
</script>

<template>
  <div ref="root" class="multi-select">
    <button
      type="button"
      class="multi-select-trigger"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      @click="toggleOpen"
    >
      <span class="multi-select-label">{{ label }}</span>
      <span class="multi-select-summary" :class="{ 'has-selection': modelValue.length }">{{ selectedSummary }}</span>
      <Icon name="down" :size="16" :sw="2" :class="{ rotated: isOpen }" />
    </button>

    <div v-if="isOpen" class="multi-select-panel" @pointerdown.stop>
      <label class="multi-select-search">
        <Icon name="search" :size="17" :sw="2" />
        <input ref="searchInput" v-model="query" type="search" :aria-label="'חיפוש ' + label" placeholder="חיפוש אפשרויות…" />
      </label>

      <div class="multi-select-actions">
        <button type="button" class="multi-select-action" :disabled="!visibleOptions.length" @click="toggleVisible">
          {{ allVisibleSelected ? 'ביטול בחירת התוצאות' : 'בחירת כל התוצאות' }}
        </button>
        <button type="button" class="multi-select-action" :disabled="!modelValue.length" @click="clearSelection">ניקוי</button>
      </div>

      <div class="multi-select-options" role="group" :aria-label="label">
        <label v-for="option in visibleOptions" :key="option.value" class="multi-select-option">
          <input
            type="checkbox"
            :checked="modelValue.includes(option.value)"
            @change="toggleOption(option.value)"
          />
          <span>{{ option.label }}</span>
        </label>
        <div v-if="!visibleOptions.length" class="multi-select-empty">לא נמצאו אפשרויות</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.multi-select {
  position: relative;
  min-width: 0;
}

.multi-select-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border: 1px solid #EAEDEF;
  border-radius: 9px;
  background: #fff;
  color: #2F305C;
  text-align: start;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}

.multi-select-trigger:hover,
.multi-select-trigger[aria-expanded="true"] {
  border-color: #5D87FF;
  box-shadow: 0 0 0 3px #E2E8F8;
}

.multi-select-trigger:focus-visible,
.multi-select-action:focus-visible {
  outline: 2px solid #5D87FF;
  outline-offset: 2px;
}

.multi-select-label {
  flex-shrink: 0;
  font-size: 13px;
  color: #6D6E8D;
}

.multi-select-summary {
  min-width: 0;
  margin-inline-start: auto;
  overflow: hidden;
  color: #6D6E8D;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.multi-select-summary.has-selection {
  color: #2F305C;
  font-weight: 600;
}

.multi-select-trigger :deep(svg) {
  flex-shrink: 0;
  color: #6D6E8D;
  transition: transform .15s;
}

.multi-select-trigger :deep(svg.rotated) {
  transform: rotate(180deg);
}

.multi-select-panel {
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  inset-inline-start: 0;
  width: max(100%, 280px);
  max-width: calc(100vw - 32px);
  padding: 10px;
  border: 1px solid #EAEDEF;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 12px 28px rgba(28, 38, 74, .16), 0 2px 6px rgba(28, 38, 74, .06);
}

.multi-select-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 10px;
  border: 1px solid #EAEDEF;
  border-radius: 7px;
  color: #6D6E8D;
}

.multi-select-search:focus-within {
  border-color: #5D87FF;
  box-shadow: 0 0 0 3px #E2E8F8;
}

.multi-select-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #2F305C;
  font-size: 13px;
}

.multi-select-search input::placeholder {
  color: #9A9AAF;
}

.multi-select-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 2px;
  border-bottom: 1px solid #EAEDEF;
}

.multi-select-action {
  padding: 4px 6px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: #4A76F0;
  font-size: 12px;
  cursor: pointer;
}

.multi-select-action:hover:not(:disabled) {
  background: #EFF3FF;
}

.multi-select-action:disabled {
  color: #ACACBE;
  cursor: default;
}

.multi-select-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 220px;
  overflow: auto;
  padding-top: 5px;
}

.multi-select-option {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 36px;
  min-width: 0;
  padding: 0 8px;
  border-radius: 6px;
  color: #2F305C;
  font-size: 13px;
  overflow: hidden;
  cursor: pointer;
}

.multi-select-option:hover {
  background: #F5F7FF;
}

.multi-select-option input {
  flex: 0 0 16px;
  width: 16px;
  min-width: 16px;
  height: 16px;
  margin: 0;
  accent-color: #5D87FF;
}

.multi-select-empty {
  padding: 14px 8px;
  color: #6D6E8D;
  font-size: 13px;
  text-align: center;
}
</style>