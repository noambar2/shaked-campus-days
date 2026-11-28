<script setup lang="ts">
import { dayLabel, removedTip } from '@/lib/dates'
import HoverTip from '@/components/HoverTip.vue'
import type { RemovedDate } from '@/types'

defineProps<{ removed: RemovedDate }>()
</script>
<template>
  <HoverTip :text="removedTip(removed)">
    <span class="date-chip is-removed" tabindex="0" :aria-label="dayLabel(removed.d) + ' · ' + removedTip(removed)">{{ dayLabel(removed.d) }}</span>
  </HoverTip>
</template>
