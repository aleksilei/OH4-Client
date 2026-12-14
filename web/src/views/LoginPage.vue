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
  IonInput
} from '@ionic/vue'
import { useChatStore } from '@/stores/chat';
import router from '@/router';

const chat = useChatStore()
const nick = ref('')

async function login() {
    const name = nick.value.trim()
    if (!name) return
    try {
        await chat.connect(name)
        nick.value = ''
        router.push('/rooms')
    } catch {
        console.log('Login failed')
    }
}

</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Oh4 Chat</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
        <form @submit.prevent="login">
            <ion-input
                v-model="nick"
                label="Type a temporary username"
                label-placement="floating"
                fill="outline"
                autofocus
            />
            <ion-button type="submit" expand="block" :disabled="!nick.trim()">
                Continue
            </ion-button>
        </form>
    </ion-content>
  </ion-page>
</template>
