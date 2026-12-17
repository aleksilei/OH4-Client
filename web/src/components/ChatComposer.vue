<script setup lang="ts">
import { ref } from 'vue'
import { IonButton, IonIcon, IonTextarea } from '@ionic/vue'
import { close, send } from 'ionicons/icons'
import type { ChatMessage } from '@/types/messages'
import { useChatStore } from '@/stores/chat'

defineProps<{
    placeholder?: string
    disabled?: boolean
}>()

const replyingTo = defineModel<ChatMessage | null>('replyingTo', { default: null })

const emit = defineEmits<{
    send: [text: string, inReplyTo?: string]
}>()

const draft = ref('')
const textarea = ref<InstanceType<typeof IonTextarea>>()
const chat = useChatStore()

function submit() {
    if (!chat.connected) return
    const text = draft.value.trim()
    if (!text) return
    emit('send', text, replyingTo.value?.id)
    draft.value = ''
    replyingTo.value = null
}

function onEnter(e: KeyboardEvent) {
    if (e.isComposing) return
    e.preventDefault()
    submit()
}

function cancelReply() {
    replyingTo.value = null
}

function focus() {
    textarea.value?.$el.setFocus()
}

defineExpose({ focus })
</script>

<template>
    <div class="composer">
        <div v-if="replyingTo" class="input-row reply-bar">
            <span class="reply-bar-text">Replying to {{ replyingTo.user }}</span>
            <ion-button
                fill="outline"
                color="danger"
                size="small"
                aria-label="Cancel reply"
                @click="cancelReply"
            >
                <ion-icon slot="icon-only" :icon="close" />
            </ion-button>
        </div>

        <form @submit.prevent="submit" class="input-row ion-align-items-end">
            <ion-textarea
                ref="textarea"
                v-model="draft"
                :placeholder="placeholder"
                :auto-grow="true"
                enterkeyhint="send"
                @keydown.enter="onEnter"
            />
            <ion-button
                type="submit"
                color="success"
                class="send-button"
                :disabled="disabled || !draft.trim()"
            >
                <ion-icon slot="icon-only" :icon="send" />
            </ion-button>
        </form>
    </div>
</template>

<style scoped>
ion-textarea {
    max-height: 30vh;
    overflow-y: auto;
}
</style>
