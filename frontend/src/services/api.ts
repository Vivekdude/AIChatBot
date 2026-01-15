import axios from 'axios'
import type { Conversation, ChatRequest, ChatResponse } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const conversationsAPI = {
  getAll: async (): Promise<Conversation[]> => {
    const response = await api.get<Conversation[]>('/conversations/')
    return response.data
  },

  getById: async (id: number): Promise<Conversation> => {
    const response = await api.get<Conversation>(`/conversations/${id}`)
    return response.data
  },

  create: async (title: string = 'New Chat'): Promise<Conversation> => {
    const response = await api.post<Conversation>('/conversations/', { title })
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/conversations/${id}`)
  },

  updateTitle: async (id: number, title: string): Promise<Conversation> => {
    const response = await api.patch<Conversation>(`/conversations/${id}?title=${encodeURIComponent(title)}`)
    return response.data
  },
}

export const chatAPI = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>('/chat/', request)
    return response.data
  },

  sendMessageStream: async (
    request: ChatRequest,
    onChunk: (chunk: string) => void,
    onConversationId: (id: number) => void,
    onComplete: (messageId: number) => void,
    onError: (error: string) => void
  ): Promise<void> => {
    const response = await fetch(`${API_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    if (!reader) {
      onError('Failed to get response stream')
      return
    }

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value)
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.conversation_id) {
              onConversationId(data.conversation_id)
            }
            if (data.content) {
              onChunk(data.content)
            }
            if (data.done && data.message_id) {
              onComplete(data.message_id)
            }
            if (data.error) {
              onError(data.error)
            }
          } catch {
            // Ignore parse errors for incomplete chunks
          }
        }
      }
    }
  },
}

export default api
