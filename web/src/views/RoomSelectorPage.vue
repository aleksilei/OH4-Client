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
  useIonRouter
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

async function confirmLogout() {
    const alert = await alertController.create({
        header: 'Confirm logout?',
        message:
            'After logging out, you cannot send messages as this user. ' +
            'Logging in again with this username creates a new user instead of logging back in. ' +
            'This action cannot be undone.',
        cssClass: 'confirm-alert',
        buttons: [
            { text: 'Cancel', role: 'cancel', cssClass: 'alert-cancel' },
            { text: 'Logout', role: 'confirm', cssClass: 'alert-danger' }
        ]
    })
    await alert.present()
    
    const { role } = await alert.onDidDismiss()
    if (role !== 'confirm') return
    
    chat.logout()
    ionRouter.navigate('/', 'root', 'replace')
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Oh4 Chat roomlist | Logged in as {{ chat.nick }}</ion-title>
        <ion-buttons slot="end">
            <ion-button color="danger" fill="outline" @click="confirmLogout">Logout</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
        <ion-list>
            <ion-item
                v-for="ch in chat.channels"
                :key="ch.name"
                button
                :color="ch.name === chat.currentChannel ? 'success' : undefined"
                @click="join(ch.name)"
            >
                <ion-label>{{ ch.name }}</ion-label>
                <ion-badge slot="end">{{ ch.users }}</ion-badge>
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
            <ion-button type="submit" :disabled="!roomName.trim()">
                Continue
            </ion-button>
        </form>
    </ion-content>
  </ion-page>
</template>
