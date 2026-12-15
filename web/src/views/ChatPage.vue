<script setup lang="ts">
import { nextTick, ref } from 'vue'
import {
  IonContent,
  IonFooter,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  IonList,
  IonButtons,
  IonBackButton,
  modalController
} from '@ionic/vue'
import TopicDialog from '@/components/TopicDialog.vue';
import { useChatStore } from '@/stores/chat';
import router from '@/router';
import type { ChatMessage } from '@/types/messages';
import TimelineEvent from '@/components/TimelineEvent.vue';
import ChatMessageItem from '@/components/ChatMessageItem.vue';
import ChatComposer from '@/components/ChatComposer.vue';

const chat = useChatStore()
const replyingTo = ref<ChatMessage | null>(null)
const list = ref<InstanceType<typeof IonList>>()
const content = ref<InstanceType<typeof IonContent>>()
const composer = ref<InstanceType<typeof ChatComposer>>()
const highlighted = ref<string | null>(null)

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

async function sendMessage(text: string, inReplyTo?: string) {
    chat.sendChat(text, inReplyTo)

    // Wait for Vue to render the new message before scrolling to it
    await nextTick()
    await content.value?.$el.scrollToBottom(200)
}

async function editTopic() {
    const modal = await modalController.create({
        component: TopicDialog,
        componentProps: { current: chat.currentTopic ?? '' },
        cssClass: 'topic-dialog',
    })
    await modal.present()

    const { data, role } = await modal.onWillDismiss<string>()
    if (role === 'confirm' && data) chat.changeTopic(data)
}

function openUser(user: string) {
    console.log('clicked', user)
}
</script>

<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button default-href="/rooms" />
                </ion-buttons>
                <ion-title>
                    <div class="room-name">{{ chat.currentChannel }}</div>
                    <button
                        type="button"
                        class="room-topic"
                        :disabled="!chat.connected"
                        @click="editTopic"
                    >
                        {{ chat.currentTopic || 'Set a topic' }}
                    </button>
                </ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content ref="content" class="ion-padding">
            <p v-if="!chat.connected">Connecting...</p>

            <ion-list ref="list" lines="none" class="timeline">
                <template v-for="event in chat.timeline" :key="event.id">
                    <TimelineEvent
                        v-if="event.kind === 'event'"
                        :text="event.text"
                        :tone="event.tone"
                    />
                    <ChatMessageItem
                        v-else
                        :message="event.msg"
                        :highlighted="highlighted === event.id"
                        @reply="startReply"
                        @open-user="openUser"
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
                    :placeholder="`Message #${chat.currentChannel}`"
                    :disabled="!chat.connected"
                    @send="sendMessage"
                />
            </ion-toolbar>
        </ion-footer>
    </ion-page>
</template>

<style scoped>
.timeline { background: transparent; }

.room-name,
.room-topic {
    display: block;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.room-topic {
    padding: 0;
    border: none;
    background: none;
    font: inherit;
    font-size: 0.75em;
    font-weight: normal;
    text-align: left;
    color: var(--ion-color-primary);
    cursor: pointer;
}

.room-topic:disabled {
    color: var(--ion-color-medium);
    cursor: default;
}
</style>
