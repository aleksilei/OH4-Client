import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { confirmLogout } from '@/utils/logout'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/views/LoginPage.vue'),
  },
  {
    path: '/rooms',
    component: () => import('@/views/RoomSelectorPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/chat',
    component: () => import('@/views/ChatPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/help',
    component: () => import('@/views/HelpPage.vue'),
  },
  {
    path: '/dm/:nick',
    name: 'dm',
    component: () => import('@/views/DirectMessagePage.vue'),
    props: true,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const chat = useChatStore()
  if (to.meta.requiresAuth && !chat.nick) return '/'
    
  if (to.path === '/' && chat.nick) {
    if (!(await confirmLogout())) return false
    chat.logout()
  }
})

export default router
