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
  IonInput
} from '@ionic/vue'
import { useChatStore } from '@/stores/chat';
import router from '@/router';
import { showError } from '@/utils/notify';

const chat = useChatStore()
const nick = ref('')
const connecting = ref(false)

async function login() {
    const name = nick.value.trim()
    if (!name || connecting.value) return
    connecting.value = true
    try {
        await chat.connect(name)
        nick.value = ''
        router.push('/rooms')
    } catch {
        showError('Could not reach the server. Try again.')
    } finally {
        connecting.value = false
    }
}

</script>

<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-button router-link="/help">Help</ion-button>
                </ion-buttons>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding">
            <form class="login" @submit.prevent="login">
                <h1>Sign in</h1>
                <ion-input
                    v-model="nick"
                    aria-label="Username"
                    placeholder="Type a temporary username"
                    fill="outline"
                    autocapitalize="off"
                    autocomplete="off"
                    :disabled="connecting"
                />
                <ion-button
                    type="submit"
                    expand="block"
                    fill="outline"
                    color="success"
                    :disabled="connecting || !nick.trim()"
                >
                    {{ connecting ? 'Connecting…' : 'Continue' }}
                </ion-button>
            </form>
        </ion-content>
    </ion-page>
</template>

<style scoped>
.login {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    max-width: 320px;
    margin: 15vh auto 0;
    text-align: center;
}

.login h1 {
    margin: 0 0 8px;
    font-size: 1.5rem;
    font-weight: normal;
}

.login ion-button {
    margin: 0;
}
</style>
