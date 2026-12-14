<script setup lang="ts">
import { ref } from 'vue'
import { IonButton, IonIcon, IonTextarea } from '@ionic/vue'
import { close, send } from 'ionicons/icons'
import type { ChatMessage } from '@/types/messages'

defineProps<{
    placeholder?: string
    disabled?: boolean
}>()

// Two-way bound with the parent: v-model:replying-to="..."
const replyingTo = defineModel<ChatMessage | null>('replyingTo', { default: null })

const emit = defineEmits<{
    send: [text: string, inReplyTo?: string]
}>()

const draft = ref('')
const textarea = ref<InstanceType<typeof IonTextarea>>()

function submit() {
    const text = draft.value.trim()
    if (!text) return
    emit('send', text, replyingTo.value?.id)
    draft.value = ''
    replyingTo.value = null
}

function cancelReply() {
    replyingTo.value = null
}

function focus() {
    textarea.value?.$el.setFocus()
}

// Lets the parent call composer.value?.focus()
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
                :rows="1"
                enterkeyhint="send"
                @keydown.enter.exact.prevent="submit"
                @keydown.esc="cancelReply"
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
