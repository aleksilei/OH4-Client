<script setup lang="ts">
import { IonItem, IonItemOption, IonItemOptions, IonItemSliding } from '@ionic/vue'
import type { ChatMessage } from '@/types/messages'
import { formatTime } from '@/utils/time'
import ReplyQuote from './ReplyQuote.vue'

withDefaults(defineProps<{
    message: ChatMessage
    highlighted?: boolean
    authorClickable?: boolean
    own?: boolean
}>(), {
    authorClickable: true
})

const emit = defineEmits<{
    reply: [message: ChatMessage]
    openUser: [user: string]
    jump: [id: string]
}>()

</script>

<template>
    <ion-item-sliding>
        <ion-item class="message-item">
            <article :id="`msg-${message.id}`" class="message" :class="{ highlight: highlighted }">
                <button
                    v-if="authorClickable && !own"
                    type="button"
                    class="message-author"
                    @click="emit('openUser', message.user)"
                >
                    {{ message.user }} {{ formatTime(message.sent) }}
                </button>
                <span v-else class="message-author static" :class="{ own }">
                    {{ message.user }} {{ formatTime(message.sent) }}
                </span>
                <ReplyQuote v-if="message.inReplyTo" :reply-to="message.inReplyTo" @jump="emit('jump', $event)" />
                <p class="message-body">{{ message.message }}</p>
            </article>
        </ion-item>

        <ion-item-options side="end" @ion-swipe="emit('reply', message)">
            <ion-item-option expandable @click="emit('reply', message)">Reply</ion-item-option>
        </ion-item-options>
    </ion-item-sliding>
</template>

<style scoped>
.message {
    width: 100%;
    border-left: 2px solid var(--ion-color-medium);
    padding: 2px 0 2px 16px;
    margin-bottom: 20px;
}

.message-author {
    background: none;
    border: none;
    padding: 0;
    margin-bottom: 6px;
    font: inherit;
    color: var(--ion-color-primary);
    cursor: pointer;
}

.message-body {
    margin: 0 0 4px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.message-item {
    --background: transparent;
    --padding-start: 0;
    --inner-padding-end: 0;
}

.message.highlight {
    animation: reply-flash 1.5s ease-out;
}
    
.message-author.static {
    display: block;
    color: inherit;
    cursor: default;
}

.message-author.own {
    color: var(--ion-color-success);
}

@keyframes reply-flash {
    from { background: rgba(var(--ion-color-primary-rgb), 0.25); }
    to   { background: transparent; }
}
</style>
