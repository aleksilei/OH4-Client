<script setup lang="ts">
import { ref, computed } from 'vue'
import { onIonViewDidEnter, IonBackButton, IonButtons, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { useChatStore } from '@/stores/chat'
import ConversationView from '@/components/ConversationView.vue'

const props = defineProps<{
    nick: string
}>()

const chat = useChatStore()
const entries = computed(() => chat.conversation(props.nick))
const conversation = ref<InstanceType<typeof ConversationView>>()

function send(text: string, inReplyTo?: string) {
    chat.sendDirect(props.nick, text, inReplyTo)
}

onIonViewDidEnter(() => {
    conversation.value?.scrollToBottom()
})
</script>

<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button default-href="/rooms" />
                </ion-buttons>
                <ion-title class="start-title">
                    <div class="title-main">{{ nick }}</div>
                    <div class="title-sub">Private message</div>
                </ion-title>
            </ion-toolbar>
        </ion-header>

        <ConversationView
            ref="conversation"
            :entries="entries"
            :placeholder="`Message ${nick}`"
            :authors-clickable="false"
            @send="send"
        >
            <template #empty>
                <p>No messages yet.<br>{{ nick }} only receives messages when they are online.</p>
                <p>Swipe a message left to reply!</p>
            </template>
        </ConversationView>
    </ion-page>
</template>
