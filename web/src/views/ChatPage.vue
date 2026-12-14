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
  IonTextarea,
  IonIcon
} from '@ionic/vue'
import { useChatStore } from '@/stores/chat';
import router from '@/router';
import { send } from 'ionicons/icons'

const chat = useChatStore()
onIonViewWillEnter(() => {
    if (!chat.connected) {
        router.replace('/')
        return
    }
})

const draft = ref('')

function submit() {
    const text = draft.value.trim()
    if (!text) return
    chat.sendChat(text)
    draft.value = ''
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Logged in as {{ chat.nick }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p v-if="!chat.connected">Connecting...</p>
      
      <p v-for="m in chat.chatMessages" :key="m.id">
        <strong>{{ m.user }}</strong>: {{ m.message }}
      </p>
    </ion-content>
    
    <ion-footer>
        <ion-toolbar>
            <form @submit.prevent="submit" class="composer">
                <ion-textarea
                    v-model="draft"
                    :placeholder="`Message #${chat.currentChannel}`"
                    :auto-grow="true"
                    :rows="1"
                    enterkeyhint="send"
                    @keydown.enter.exact.prevent="submit"
                />
                <ion-button type="submit" fill="clear" :disabled="!draft.trim()">
                    <ion-icon slot="icon-only" :icon="send"/>
                </ion-button>
            </form>
        </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<style>
.composer {
    display: flex;
    align-items: flex-end;
    gap: 4px;
}
.composer ion-textarea {
    flex: 1;
}
</style>