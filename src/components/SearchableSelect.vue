<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '@/components/Icon.vue'
import { appRect } from '@/lib/anchor'

interface Option {
  value: string
  label: string
}

const props = withDefaults(defineProps<{
  id: string
  label: string
  modelValue: string
  options: Option[]
  placeholder?: string
  invalid?: boolean
  searchable?: boolean
}>(), { placeholder: 'בחירה', invalid: false, searchable: true })

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isOpen = ref(false)
const query = ref('')
const root = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

const PANEL_HEIGHT = 290

const updatePosition = () => {
  if (!root.value) return
  const rect = appRect(root.value)
  const width = Math.max(rect.width, 240)
  const left = Math.max(8, Math.min(rect.right - width, rect.viewportWidth - width - 8))
  const openUp = rect.bottom + 4 + PANEL_HEIGHT > rect.viewportHeight && rect.top > PANEL_HEIGHT
  panelStyle.value = {
    left: left + 'px',
    width: width + 'px',
    ...(openUp ? { bottom: rect.viewportHeight - rect.top + 4 + 'px' } : { top: rect.bottom + 4 + 'px' }),
  }
}

const selectedLabel = computed(() => props.options.find(option => option.value === props.modelValue)?.label || '')
const filteredOptions = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('he')
  return props.options.filter(option => option.label.toLocaleLowerCase('he').includes(search))
})

watch(isOpen, async open => {
  if (open) {
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    await nextTick()
    searchInput.value?.focus()
  } else {
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
    query.value = ''
  }
})

const selectOption = (value: string) => {
  emit('update:modelValue', value)
  isOpen.value = false
}

const onDocumentPointerDown = (event: PointerEvent) => {
  if (!(event.target instanceof Node)) return
  if (root.value?.contains(event.target) || panel.value?.contains(event.target)) return
  isOpen.value = false
}

const onDocumentKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onDocumentKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeyDown)
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
})
</script>

<template>
  <div ref="root" class="institution-select">
    <button
      :id="id"
      type="button"
      class="institution-select-trigger"
      :class="{ 'is-err': invalid }"
      :aria-invalid="invalid"
      :aria-label="label"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      @click="isOpen = !isOpen"
    >
      <span :class="{ 'is-placeholder': !selectedLabel }">{{ selectedLabel || placeholder }}</span>
      <Icon name="down" :size="15" :sw="2" :class="{ rotated: isOpen }" />
    </button>

    <Teleport to=".app" defer>
      <div v-if="isOpen" ref="panel" class="institution-select-panel" dir="rtl" :style="panelStyle">
        <label v-if="searchable" class="institution-select-search">
          <Icon name="search" :size="16" :sw="2" />
          <input ref="searchInput" v-model="query" type="search" :aria-label="'חיפוש ' + label" placeholder="חיפוש…" />
        </label>
        <div class="institution-select-options" role="listbox" :aria-label="label">
          <button
            v-for="option in filteredOptions"
            :key="option.value"
            type="button"
            class="institution-select-option"
            role="option"
            :aria-selected="modelValue === option.value"
            @click="selectOption(option.value)"
          >
            <span>{{ option.label }}</span>
            <Icon v-if="modelValue === option.value" name="check" :size="16" :sw="2.5" />
          </button>
          <div v-if="!filteredOptions.length" class="institution-select-empty">לא נמצאו תוצאות</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.institution-select {
  display: block;
  width: 100%;
  min-width: 0;
}

.institution-select-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #EAEDEF;
  border-radius: 8px;
  background: #fff;
  color: #2F305C;
  font: inherit;
  font-size: 14px;
  text-align: start;
  cursor: pointer;
}

.institution-select-trigger:hover,
.institution-select-trigger[aria-expanded="true"] {
  border-color: #5D87FF;
}

.institution-select-trigger:focus-visible {
  outline: none;
  border-color: #5D87FF;
  box-shadow: 0 0 0 3px #E2E8F8;
}

.institution-select-trigger > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.institution-select-trigger .is-placeholder {
  color: #6D6E8D;
}

.institution-select-trigger.is-err {
  border-color: #FF1D47;
  background: #FFFAFB;
}

.institution-select-trigger :deep(svg) {
  flex: 0 0 auto;
  color: #6D6E8D;
  transition: transform .15s;
}

.institution-select-trigger :deep(svg.rotated) {
  transform: rotate(180deg);
}

.institution-select-panel {
  position: fixed;
  z-index: 60;
  padding: 8px;
  border: 1px solid #EAEDEF;
  border-radius: 8px;
  background: #fff;
  color: #2F305C;
  font-family: "Noto Sans Hebrew", Arial, sans-serif;
}

.institution-select-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 9px;
  border: 1px solid #EAEDEF;
  border-radius: 6px;
  color: #6D6E8D;
}

.institution-select-search:focus-within {
  border-color: #5D87FF;
  box-shadow: 0 0 0 2px #E2E8F8;
}

.institution-select-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #2F305C;
  font: inherit;
  font-size: 13px;
}

.institution-select-search input::placeholder {
  color: #9A9AAF;
}

.institution-select-options {
  display: flex;
  flex-direction: column;
  max-height: 220px;
  overflow: auto;
}

.institution-select-search + .institution-select-options {
  margin-top: 6px;
}

.institution-select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 36px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #2F305C;
  font: inherit;
  font-size: 13px;
  text-align: start;
  cursor: pointer;
}

.institution-select-option:hover,
.institution-select-option[aria-selected="true"] {
  background: #EFF3FF;
}

.institution-select-option[aria-selected="true"] {
  color: #245377;
  font-weight: 600;
}

.institution-select-option :deep(svg) {
  color: #5D87FF;
}

.institution-select-empty {
  padding: 12px 8px;
  color: #6D6E8D;
  font-size: 13px;
  text-align: center;
}
</style>