<script setup lang="ts">
import { ref } from 'vue'
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  onIonViewWillLeave,
  IonList,
  IonItem,
  IonInput,
  IonBadge,
  IonLabel,
  useIonRouter,
  IonListHeader
} from '@ionic/vue'
import { alertController } from '@ionic/vue';
import { useChatStore } from '@/stores/chat';
import router from '@/router';
import { showError } from '@/utils/notify';
import type { ChannelInfo } from '@/types/internal';

const chat = useChatStore()
const roomName = ref('')
const REFRESH_MS = 5000
const ionRouter = useIonRouter()
let refreshTimer: ReturnType<typeof setInterval> | undefined

onIonViewWillEnter(() => {
    chat.fetchChannels()
    refreshTimer = setInterval(chat.fetchChannels, REFRESH_MS)
})

onIonViewWillLeave(() => {
    clearInterval(refreshTimer)
    refreshTimer = undefined
})

async function create(input: string) {
    const name = input.trim()
    if (!name) return
    
    if (chat.channels.some((ch: ChannelInfo) => ch.name === name)) {
        showError('Room with this name already exists. Try another.')
        return
    }

    await join(name)
    roomName.value = ''
}

async function join(channel: string) {
    if (channel === chat.currentChannel) {
        router.push('/chat')
        return
    }
    
    const alert = await alertController.create({
        header: `Switch room to ${channel}?`,
        message: 'Changing rooms deletes the messages from the previously joined room. This action cannot be undone.',
        cssClass: 'confirm-alert',
        buttons: [
            { text: 'Cancel', role: 'cancel', cssClass: 'alert-cancel' },
            { text: 'Switch', role: 'confirm', cssClass: 'alert-danger' }
        ]
    })
    await alert.present()
    
    const { role } = await alert.onDidDismiss()
    if (role !== 'confirm') return

    chat.joinChannel(channel)
    router.push('/chat')
}

function logout() {
    ionRouter.navigate('/', 'root', 'replace')
}

function openChat(peer: string) {
    router.push({ name: 'dm', params: { nick: peer }})
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
            <ion-button router-link="/help">Help</ion-button>
        </ion-buttons>
        <ion-title>Logged in as: {{ chat.nick }}</ion-title>
        <ion-buttons slot="end">
            <ion-button color="danger" fill="outline" size="small" @click="logout">Logout</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
        <h2>Rooms</h2>
        <ion-list class="card-list" lines="none">
            <ion-item
                v-for="ch in chat.channels"
                :key="ch.name"
                button
                :detail="false"
                class="card"
                :class="{ current: ch.name === chat.currentChannel }"
                @click="join(ch.name)"
            >
                <ion-label>{{ ch.name }}</ion-label>
                <span slot="end">{{ ch.users }} {{ ch.users === 1 ? 'user' : 'users' }}</span>
            </ion-item>
        </ion-list>

        <form @submit.prevent="create(roomName)" class="input-row">
            <ion-input
                v-model="roomName"
                label="Room name"
                label-placement="floating"
                fill="outline"
                autofocus
            />
            <ion-button type="submit" :disabled="!roomName.trim()">Create room</ion-button>
        </form>

        <h2>Private chats</h2>
        <ion-list class="card-list" lines="none">
            <ion-item
                v-for="peer in chat.privateChats"
                :key="peer"
                button
                :detail="false"
                class="card"
                @click="openChat(peer)"
            >
                <ion-label>{{ peer }}</ion-label>
            </ion-item>
        </ion-list>
        <p v-if="chat.privateChats.length === 0" class="empty">
            Tap someone's name in a room to message them.
        </p>
    </ion-content>
  </ion-page>
</template>

<style scoped>
h2 {
    margin: 16px 0 12px;
}

ion-list.card-list {
    background: transparent;
    padding: 0;
}

ion-item.card {
    --background: transparent;
    --border-width: 1px;
    --border-style: solid;
    --border-color: var(--ion-color-medium);
    --border-radius: 12px;
    --inner-border-width: 0;
    --min-height: 60px;
    margin-bottom: 12px;
}

ion-item.card.current {
    --background: rgba(var(--ion-color-success-rgb), 0.25);
    --border-color: var(--ion-color-success);
}

.empty {
    color: var(--ion-color-medium);
}
</style>
