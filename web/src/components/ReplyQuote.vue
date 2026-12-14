<script setup lang="ts">
import { computed } from 'vue'
import { useChatStore } from '@/stores/chat';
import { formatTime } from '@/utils/time';

const props = defineProps<{
    replyTo: string
}>()

const emit = defineEmits<{
    jump: [id: string]
}>()

const chat = useChatStore()
const original = computed(() => chat.messagesById.get(props.replyTo))
</script>

<template>
    <button
        v-if="original"
        type="button"
        class="reply-quote"
        @click="emit('jump', props.replyTo)"
    >
        <span>{{ original.user }} {{ formatTime(original.sent) }}</span>
        <span class="reply-quote-text">{{ original.message }}</span>
    </button>
    <div v-else class="reply-quote missing">Original message not available</div>
</template>

<style scoped>
.reply-quote {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    margin: 0 0 8px;
    padding: 0 0 0 12px;
    border: none;
    border-left: 2px solid var(--ion-color-primary);
    background: none;
    font: inherit;
    font-size: 0.85em;
    text-align: left;
    color: inherit;
    cursor: pointer;
}

.reply-quote.missing {
    border-left-color: var(--ion-color-medium);
    cursor: default;
}

.reply-quote-text {
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>
