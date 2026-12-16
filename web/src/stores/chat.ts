import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import type { ChatMessage, Message } from '@/types/messages'
import { type TimelineEntry, type ChannelInfo } from "@/types/internal";
import type { EventTone } from "@/types/internal";
import type { ResumeResult } from "@/types/internal";

const SESSION_KEY = 'oh4-chat-session'
const SESSION_MAX_ENTRIES = 500

interface SavedSession {
    nick: string
    channel: string
    topic?: string
    timeline: TimelineEntry[]
    directMessages?: Record<string, TimelineEntry[]>
}

function loadSession(): SavedSession | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY)
        return raw ? JSON.parse(raw) as SavedSession : null
    } catch {
        return null
    }
}

export const useChatStore = defineStore('chat', () => {
    let ws: WebSocket | null = null
    const connected = ref(false)
    const channels = ref<ChannelInfo[]>([])

    const saved = loadSession()
    const nick = ref<string | undefined>(saved?.nick)
    const currentChannel = ref<string | undefined>(saved?.channel)
    const topic = ref<string | undefined>(saved?.topic)
    const timeline = ref<TimelineEntry[]>(saved?.timeline ?? [])
    const directMessages = ref<Record<string, TimelineEntry[]>>(saved?.directMessages ?? {})
    
    watch([nick, currentChannel, topic, timeline, directMessages], () => {
        if (!nick.value || !currentChannel.value) {
            sessionStorage.removeItem(SESSION_KEY)
            return
        }
        const session: SavedSession = {
            nick: nick.value,
            channel: currentChannel.value,
            topic: topic.value,
            timeline: timeline.value.slice(-SESSION_MAX_ENTRIES),
            directMessages: Object.fromEntries(
                Object.entries(directMessages.value).map(([peer, entries]) =>
                    [peer, entries.slice(-SESSION_MAX_ENTRIES)]
                )
            )
        }
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
        } catch (err) {
            console.warn('could not save session: ', err)
        }
    }, { deep: true })

    const messagesById = computed(() => {
        const map = new Map<string, ChatMessage>()
        for (const entries of [timeline.value, ...Object.values(directMessages.value)]) {
            for (const e of entries) {
                if (e.kind === 'message') map.set(e.id, e.msg)
            }
        }
        return map
    })
    
    function lastMessageTime(entries: TimelineEntry[]): number {
        for (let i = entries.length - 1; i >= 0; i--) {
            const e = entries[i]!
            if (e.kind === 'message') return e.msg.sent
        }
        return 0
    }
    
    const privateChats = computed(() =>
        Object.keys(directMessages.value)
            .sort((a, b) =>
                  lastMessageTime(conversation(b)) - lastMessageTime(conversation(a))
            )
    )
    
    function send(msg: Message) {
        if (ws?.readyState !== WebSocket.OPEN) return
        ws?.send(JSON.stringify(msg))
    }
    
    function handle(msg: Message) {
        switch (msg.type) {
            // TODO implement all cases
            case -1:
                console.error('server error:', msg.error)
                break
            case 1:
                if (msg.directMessageTo) {
                    conversationWith(msg.user).push({ kind: 'message', id: msg.id, msg })
                    break
                }
                const event = membershipEvent(msg)
                if (event) {
                    addEvent(event)
                    return
                }
                timeline.value.push({ kind: 'message', id: msg.id, msg })
                break
            case 3:
                topic.value = msg.topic
                break
            case 4:
                if (!msg.channels) break
                channels.value = msg.channels.map(parseChannel)
                break
            default:
                console.log('not handled yet:', msg)
        }
    }
    
    function connect(name: string, channel = 'main'): Promise<void> {
        if (ws) return Promise.resolve()
        nick.value = name
        currentChannel.value = channel

        return new Promise((resolve, reject) => {
            ws = new WebSocket('/ws')
            
            ws.onopen = () => {
                connected.value = true
                send({ type: 2, channel, nick: name})
                resolve()
            }
            ws.onerror = () => {
                reject(new Error('connection failed'))
            }
            ws.onclose = () => {
                connected.value = false
                ws = null
            }
            ws.onmessage = (event) => handle(JSON.parse(event.data))
        })
    }
    
    function logout() {
        const socket = ws
        ws = null
        if (socket) {
            socket.onopen = null
            socket.onmessage = null
            socket.onclose = null
            socket.onerror = null
            if (!socket.CLOSED) socket.close()
        }
        connected.value = false
        clearSession()
    }
    
    function clearSession() {
        nick.value = undefined
        currentChannel.value = undefined
        topic.value = undefined
        timeline.value = []
        channels.value = []
        directMessages.value = {}
    }
    
    async function resume(): Promise<ResumeResult> {
        if (!nick.value || !currentChannel.value) return 'none'
        try {
            await connect(nick.value, currentChannel.value)
            addEvent('Reconnected, some messages may be missing', 'success')
            return 'resumed'
        } catch {
            clearSession()
            return 'failed'
        }
    }
    
    function joinChannel(channel: string) {
        if (!nick.value) return
        if (channel == currentChannel.value) return
        timeline.value = []
        topic.value = undefined 
        currentChannel.value = channel
        send({ type: 2, channel, nick: nick.value })
    }
    
    function fetchChannels() {
        send({ type: 4 })
    }
    
    function parseChannel(entry: string): ChannelInfo {
        const match = entry.match(/^(.*) \((\d+)\)$/)
        if (!match) return {
            name: entry,
            users: 0
        }
        return {
            name: match[1]!,
            users: Number(match[2])
        }
    }
    
    function newMessage(text: string, inReplyTo?: string, directMessageTo?: string): ChatMessage | null {
        if (!nick.value) return null
        return {
            type: 1,
            id: crypto.randomUUID(),
            user: nick.value,
            message: text,
            sent: Date.now(),
            inReplyTo,
            directMessageTo,
        }
    }
    
    function sendChat(text: string, inReplyTo?: string) {
        const msg = newMessage(text, inReplyTo)
        if (!msg) return
        send(msg)
        timeline.value.push({ kind: 'message', id: msg.id, msg })
    }

    function sendDirect(to: string, text: string, inReplyTo?: string) {
        const msg = newMessage(text, inReplyTo, to)
        if (!msg) return
        send(msg)
        conversationWith(to).push({ kind: 'message', id: msg.id, msg })
    }
    
    function addEvent(text: string, tone: EventTone = 'neutral') {
        timeline.value.push({ kind: 'event', id: crypto.randomUUID(), text, tone })
    }
    
    function membershipEvent(msg: ChatMessage): string | null {
        if (msg.message === `${msg.user} joined the channel`) return `${msg.user} joined the chat`
        if (msg.message === `${msg.user} left the channel`) return `${msg.user} left the chat`
        return null
    }
    
    function changeTopic(text: string) {
        send({ type: 3, topic: text })
    }
    
    function conversationWith(peer: string): TimelineEntry[] {
        return (directMessages.value[peer] ??= [])
    }
    
    function conversation(peer: string): TimelineEntry[] {
        return directMessages.value[peer] ?? []
    }
    
    return {
        connected,
        timeline,
        channels,
        connect,
        currentChannel,
        currentTopic: topic,
        nick,
        joinChannel,
        fetchChannels,
        send,
        sendChat,
        messagesById,
        resume,
        clearSession,
        logout,
        changeTopic,
        directMessages,
        privateChats,
        conversation,
        sendDirect
    }
})
