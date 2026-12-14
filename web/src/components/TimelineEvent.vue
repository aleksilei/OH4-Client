<script setup lang="ts">
import type { EventTone } from '@/types/internal';

withDefaults(defineProps<{
    text: string
    tone?: EventTone
}>(), {
    tone: 'neutral'
})
</script>

<template>
    <div class="timeline-event" :class="tone">{{ text }}</div>
</template>

<style scoped>
.timeline-event {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 12px 0 20px;
    font-size: 0.85em;
    color: var(--ion-color-medium);
}

.timeline-event::before,
.timeline-event::after {
    content: '';
    flex: 1;
    border-top: 1px solid currentColor;
}

.timeline-event.danger  { color: var(--ion-color-danger); }
.timeline-event.success { color: var(--ion-color-success); }

</style>