import { useState, useEffect, useRef } from 'react'
import { Menu, X } from 'lucide-react'
import Sidebar from './components/Sidebar'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import WelcomeScreen from './components/WelcomeScreen'
import { conversationsAPI, chatAPI } from './services/api'
import type { Conversation, Message } from './types'

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load conversations on mount
  useEffect(() => {
    loadConversations()
  }, [])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  const loadConversations = async () => {
    try {
      const data = await conversationsAPI.getAll()
      setConversations(data)
    } catch (error) {
      console.error('Failed to load conversations:', error)
    }
  }

  const loadConversation = async (id: number) => {
    try {
      const data = await conversationsAPI.getById(id)
      setMessages(data.messages || [])
      setActiveConversationId(id)
    } catch (error) {
      console.error('Failed to load conversation:', error)
    }
  }

  const handleNewConversation = () => {
    setActiveConversationId(null)
    setMessages([])
    setStreamingContent('')
  }

  const handleDeleteConversation = async (id: number) => {
    try {
      await conversationsAPI.delete(id)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeConversationId === id) {
        handleNewConversation()
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    }
  }

  const handleSendMessage = async (content: string) => {
    setIsLoading(true)
    setStreamingContent('')

    // Add user message immediately
    const userMessage: Message = {
      id: Date.now(),
      conversation_id: activeConversationId || 0,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMessage])

    try {
      await chatAPI.sendMessageStream(
        { message: content, conversation_id: activeConversationId || undefined },
        // On chunk
        (chunk) => {
          setStreamingContent((prev) => prev + chunk)
        },
        // On conversation ID
        (id) => {
          if (!activeConversationId) {
            setActiveConversationId(id)
            loadConversations()
          }
        },
        // On complete
        (messageId) => {
          setMessages((prev) => [
            ...prev,
            {
              id: messageId,
              conversation_id: activeConversationId || 0,
              role: 'assistant',
              content: '',
              created_at: new Date().toISOString(),
            },
          ])
          // Update with final content
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, content: streamingContent } : m
            )
          )
          setStreamingContent('')
          setIsLoading(false)
        },
        // On error
        (error) => {
          console.error('Stream error:', error)
          setStreamingContent('')
          setIsLoading(false)
        }
      )

      // Finalize streaming content
      if (streamingContent) {
        const aiMessage: Message = {
          id: Date.now() + 1,
          conversation_id: activeConversationId || 0,
          role: 'assistant',
          content: streamingContent,
          created_at: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, aiMessage])
        setStreamingContent('')
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900">
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 z-40 transform transition-transform lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={loadConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {messages.length === 0 && !streamingContent ? (
          <WelcomeScreen onExampleClick={handleSendMessage} />
        ) : (
          <div className="flex-1 overflow-y-auto">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {streamingContent && (
              <ChatMessage
                message={{
                  id: 0,
                  conversation_id: 0,
                  role: 'assistant',
                  content: streamingContent,
                  created_at: new Date().toISOString(),
                }}
                isStreaming
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default App
