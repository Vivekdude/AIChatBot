export interface Message {
  id: number
  conversation_id: number
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Conversation {
  id: number
  title: string
  created_at: string
  updated_at?: string
  messages?: Message[]
}

export interface ChatRequest {
  message: string
  conversation_id?: number
}

export interface ChatResponse {
  message: Message
  conversation_id: number
}

export interface StreamChunk {
  content?: string
  conversation_id?: number
  done?: boolean
  message_id?: number
  error?: string
}
