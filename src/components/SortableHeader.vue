<script setup lang="ts">
import Icon from '@/components/Icon.vue'

defineProps<{ label: string; active: boolean; direction: 'asc' | 'desc' }>()
defineEmits<{ click: [] }>()
</script>

<template>
  <button type="button" class="sort-header" :class="{ 'is-active': active }" @click="$emit('click')">
    <span>{{ label }}</span>
    <Icon name="down" :size="13" :sw="2.4" :class="{ 'is-asc': active && direction === 'asc' }" />
  </button>
</template>

<style scoped>
.sort-header {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.sort-header :deep(svg) {
  opacity: 0;
  transition: opacity .15s, transform .15s;
}

.sort-header:hover :deep(svg) {
  opacity: .5;
}

.sort-header.is-active {
  color: #2F305C;
  font-weight: 600;
}

.sort-header.is-active :deep(svg) {
  opacity: 1;
  color: #5D87FF;
}

.sort-header :deep(svg.is-asc) {
  transform: rotate(180deg);
}

.sort-header:focus-visible {
  outline: 2px solid #5D87FF;
  outline-offset: 2px;
  border-radius: 4px;
}
</style>
