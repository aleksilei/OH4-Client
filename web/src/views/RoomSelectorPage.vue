<script setup lang="ts">
import { ref } from 'vue'
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonPage,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  IonList,
  IonItem,
  IonInput,
  IonBadge,
  IonLabel
} from '@ionic/vue'
import { useChatStore } from '@/stores/chat';
import router from '@/router';

const chat = useChatStore()
const roomName = ref('')

onIonViewWillEnter(() => {
    if (!chat.connected) {
        router.replace('/')
        return
    }

    chat.fetchChannels()
})

function join(channel: string) {
    console.log('joining channel: ', channel)
    chat.joinChannel(channel)
    router.push('/chat')
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Oh4 Chat roomlist | Logged in as {{ chat.nick }}</ion-title>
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
        <form @submit.prevent="join(roomName)">
            <ion-input
                v-model="roomName"
                label="Room name"
                label-placement="floating"
                fill="outline"
                autofocus
            />
            <ion-button type="submit" expand="block" :disabled="!roomName.trim()">
                Continue
            </ion-button>
        </form>
    </ion-content>
  </ion-page>
</template>
