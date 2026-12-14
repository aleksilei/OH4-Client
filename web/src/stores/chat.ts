import { defineStore } from "pinia";
import { ref } from "vue";
import type { ChatMessage, Message } from '@/types/messages'
import type { ChannelInfo } from "@/types/internal";
    
export const useChatStore = defineStore('chat', () => {
    let ws: WebSocket | null = null
    const connected = ref(false)
    const chatMessages = ref<ChatMessage[]>([])
    const channels = ref<ChannelInfo[]>([])
    const currentChannel = ref<string>()
    const nick = ref<string>()
    
    function send(msg: Message) {
        if (ws?.readyState !== WebSocket.OPEN) return
        ws?.send(JSON.stringify(msg))
    }
    
    function handle(msg: Message) {
        switch (msg.type) {
            case 1:
                chatMessages.value.push(msg)
                break
            case -1:
                console.error('server error:', msg.error)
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
    
    function joinChannel(channel: string) {
        if (!nick.value) return
        if (channel == currentChannel.value) return
        chatMessages.value = []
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
    
    function sendChat(text: string) {
        if (!nick.value) return
        const message: ChatMessage = {
            type: 1,
            id: crypto.randomUUID(),
            user: nick.value,
            message: text,
            sent: Date.now()
        }
        chatMessages.value.push(message)
        send(message)
    }
    
    return {
        connected,
        chatMessages,
        channels,
        connect,
        currentChannel,
        nick,
        joinChannel,
        fetchChannels,
        send,
        sendChat
    }
})