import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue, isPlatform } from '@ionic/vue'

import App from './App.vue'
import router from './router'

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css'

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

/* Optional CSS utils */
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

/* Dark mode following the OS setting */
import '@ionic/vue/css/palettes/dark.system.css'

/* Theme overrides */
import './theme/variables.css'

import { useChatStore } from './stores/chat.ts'
import { showError } from './utils/notify.ts'

const app = createApp(App)

app.use(IonicVue, {
  swipeBackEnabled: isPlatform('capacitor') || isPlatform('pwa')
})
app.use(createPinia())
app.use(router)

router.isReady().then(async () => {
  const chat = useChatStore()
  const result = await chat.resume()
  if (result === 'resumed' && router.currentRoute.value.path === '/') {
    await router.replace('/chat')
  }

  app.mount('#app')

  if (result === 'failed') {
    await router.replace('/')
    showError('Could not reach the server. Sign in again.')
  }
})
