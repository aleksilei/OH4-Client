<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { IonContent, IonFooter, IonList, IonToolbar } from '@ionic/vue'
import { useChatStore } from '@/stores/chat'
import type { ChatMessage } from '@/types/messages'
import type { TimelineEntry } from '@/types/internal'
import TimelineEvent from './TimelineEvent.vue'
import ChatMessageItem from './ChatMessageItem.vue'
import ChatComposer from './ChatComposer.vue'

const props = withDefaults(defineProps<{
    entries: TimelineEntry[]
    placeholder: string
    authorsClickable?: boolean
}>(), {
    authorsClickable: true,
})

const emit = defineEmits<{
    send: [text: string, inReplyTo?: string]
    openUser: [user: string]
}>()

const chat = useChatStore()
const replyingTo = ref<ChatMessage | null>(null)
const highlighted = ref<string | null>(null)
const list = ref<InstanceType<typeof IonList>>()
const content = ref<InstanceType<typeof IonContent>>()
const composer = ref<InstanceType<typeof ChatComposer>>()
const hasMessages = computed(() => props.entries.some(e => e.kind === 'message'))

watch(() => props.entries.length, async () => {
    const nearBottom = await isNearBottom()
    await nextTick()
    if (nearBottom) scrollToBottom()
})

async function isNearBottom(threshold = 150) {
    const el = await content.value?.$el.getScrollElement()
    if (!el) return true
    return el.scrollHeight - el.scrollTop - el.clientHeight < threshold
}

function scrollToMessage(id: string) {
    document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    highlighted.value = id
    setTimeout(() => {
        if (highlighted.value === id) highlighted.value = null
    }, 1500)
}

async function startReply(msg: ChatMessage) {
    replyingTo.value = msg
    await list.value?.$el.closeSlidingItems()
    composer.value?.focus()
}

async function onSend(text: string, inReplyTo?: string) {
    emit('send', text, inReplyTo)

    await nextTick()
    scrollToBottom()
}

function scrollToBottom() {
    content.value?.$el.scrollToBottom(200)
}

defineExpose({ scrollToBottom })
</script>

<template>
    <ion-content ref="content" class="ion-padding">
        <div v-if="!hasMessages" class="empty">
            <slot name="empty" />
        </div>

        <ion-list ref="list" lines="none" class="timeline">
            <template v-for="entry in entries" :key="entry.id">
                <TimelineEvent
                    v-if="entry.kind === 'event'"
                    :text="entry.text"
                    :tone="entry.tone"
                />
                <ChatMessageItem
                    v-else
                    :message="entry.msg"
                    :own="entry.msg.user === chat.nick"
                    :highlighted="highlighted === entry.id"
                    :author-clickable="authorsClickable"
                    @reply="startReply"
                    @open-user="emit('openUser', $event)"
                    @jump="scrollToMessage"
                />
            </template>
        </ion-list>
    </ion-content>

    <ion-footer>
        <ion-toolbar>
            <ChatComposer
                ref="composer"
                v-model:replying-to="replyingTo"
                :placeholder="placeholder"
                :disabled="!chat.connected"
                @send="onSend"
            />
        </ion-toolbar>
    </ion-footer>
</template>

<style scoped>
.timeline { background: transparent; }

.empty {
    margin-top: 15vh;
    text-align: center;
    color: var(--ion-color-medium);
}
</style>
