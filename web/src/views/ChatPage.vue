<script setup lang="ts">
import { nextTick, ref } from 'vue'
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonList,
  IonButtons,
  IonBackButton,
  modalController
} from '@ionic/vue'
import TopicDialog from '@/components/TopicDialog.vue';
import { useChatStore } from '@/stores/chat';
import ConversationView from '@/components/ConversationView.vue';
import { alertController } from '@ionic/vue';
import router from '@/router';

const chat = useChatStore()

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

async function openUser(user: string) {
    if (user === chat.nick) return
    
    const alert = await alertController.create({
        header: `Message ${user}?`,
        cssClass: 'confirm-alert',
        buttons: [
            { text: 'Cancel', role: 'cancel', cssClass: 'alert-cancel' },
            { text: 'Yes', role: 'confirm', cssClass: 'alert-success' },
        ]
    })
    await alert.present()
    
    const { role } = await alert.onDidDismiss()
    if (role !== 'confirm') return
    
    router.push({ name: 'dm', params: { nick: user }})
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
                    <div class="title-main">{{ chat.currentChannel }}</div>
                    <button
                        type="button"
                        class="title-sub room-topic"
                        :disabled="!chat.connected"
                        @click="editTopic"
                    >
                        {{ chat.currentTopic || 'Set a topic' }}
                    </button>
                </ion-title>
            </ion-toolbar>
        </ion-header>

        <ConversationView
            :entries="chat.timeline"
            :placeholder="`Message #${chat.currentChannel}`"
            @send="chat.sendChat"
            @open-user="openUser"
        />
    </ion-page>
</template>

<style scoped>
.room-topic {
    padding: 0;
    border: none;
    background: none;
    font-family: inherit;
    text-align: left;
    color: var(--ion-color-primary);
    cursor: pointer;
}

.room-topic:disabled {
    color: var(--ion-color-medium);
    cursor: default;
}
</style>
