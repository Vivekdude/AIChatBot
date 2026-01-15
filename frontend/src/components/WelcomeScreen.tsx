import { Sparkles, Code, BookOpen, Lightbulb } from 'lucide-react'

interface WelcomeScreenProps {
  onExampleClick: (message: string) => void
}

const examples = [
  {
    icon: Code,
    title: 'Write code',
    prompt: 'Write a Python function to find the nth Fibonacci number',
  },
  {
    icon: BookOpen,
    title: 'Explain concepts',
    prompt: 'Explain how React hooks work in simple terms',
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm ideas',
    prompt: 'Give me 5 creative project ideas for a portfolio',
  },
  {
    icon: Sparkles,
    title: 'Creative writing',
    prompt: 'Write a short poem about programming',
  },
]

export default function WelcomeScreen({ onExampleClick }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900 mb-4">
          <Sparkles className="w-8 h-8 text-primary-500" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Welcome to AI Chat</h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          Your intelligent assistant powered by OpenAI. Ask questions, get code help, or have a conversation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
        {examples.map((example, index) => (
          <button
            key={index}
            onClick={() => onExampleClick(example.prompt)}
            className="flex items-start gap-3 p-4 rounded-xl border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
          >
            <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900">
              <example.icon className="w-5 h-5 text-primary-500" />
            </div>
            <div>
              <div className="font-medium mb-1">{example.title}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                "{example.prompt}"
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
