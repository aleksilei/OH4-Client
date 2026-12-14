import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/views/LoginPage.vue'),
  },
  {
    path: '/rooms',
    component: () => import('@/views/RoomSelectorPage.vue'),
  },
  {
    path: '/chat',
    component: () => import('@/views/ChatPage.vue'),
  },
  {
    path: '/help',
    component: () => import('@/views/HelpPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
