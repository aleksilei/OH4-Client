import type { ChatMessage } from "./messages"

export interface ChannelInfo {
    name: string
    users: number
}

export type EventTone = 'neutral' | 'danger' | 'success'

export type TimelineEntry =
    | { kind: 'message'; id: string; msg: ChatMessage }
    | { kind: 'event'; id: string; text: string; tone: EventTone }

export type ResumeResult = 'none' | 'resumed' | 'failed'