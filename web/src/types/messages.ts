export interface ErrorMessage {
    type: -1
    error: string
    clientShutdown: number
}

export interface StatusMessage {
    type: 0
    status: string
}

export interface ChatMessage {
    type: 1
    id: string
    user: string
    message: string
    sent: number
    inReplyTo?: string
    directMessageTo?: string
}

export interface JoinMessage {
    type: 2
    channel: string
    nick: string
}

export interface TopicMessage {
    type: 3
    topic: string
}

export interface ListChannelsMessage {
    type: 4
    channels?: string[]
}

export type Message = 
    | ErrorMessage
    | StatusMessage
    | ChatMessage
    | JoinMessage
    | TopicMessage
    | ListChannelsMessage
