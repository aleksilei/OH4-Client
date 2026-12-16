<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue'
import { watch } from 'vue';
import { toastController } from '@ionic/vue';
import { useChatStore } from './stores/chat';

const chat = useChatStore()
let toast: HTMLIonToastElement | undefined

watch(() => chat.reconnecting, async (on) => {
  if (on && !toast) {
    toast = await toastController.create({
      message: 'Reconnecting...',
      color: 'warning',
      position: 'top',
      cssClass: 'error-toast'
    })
    await toast.present()
    if (!chat.reconnecting) await hideToast()
  } else if (!on) {
    await hideToast()
  }
})

async function hideToast() {
  await toast?.dismiss()
  toast = undefined
}
</script>

<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>
