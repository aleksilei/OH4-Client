<script setup lang="ts">
import { IonApp, IonRouterOutlet, isPlatform } from '@ionic/vue'
import { watch } from 'vue';
import { toastController } from '@ionic/vue';
import { useChatStore } from './stores/chat';

const chat = useChatStore()
const animatePages = isPlatform('capacitor') || isPlatform('pwa')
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
    <ion-router-outlet :animated="animatePages"/>
  </ion-app>
</template>
