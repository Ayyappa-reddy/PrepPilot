'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, AlertTriangle, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import toast from 'react-hot-toast'

interface Question {
  id: string
  question_text: string
  options: string[]
  correct_answer: number
  explanation: string
  marks: number
}

interface Quiz {
  id: string
  title: string
  description: string
  duration_minutes: number
  questions: Question[]
}

export default function QuizAttemptPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const quizId = params.id as string

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [fullscreenWarning, setFullscreenWarning] = useState(false)
  const [exitCount, setExitCount] = useState(0)

  useEffect(() => {
    fetchQuiz()
    // Request fullscreen
    requestFullscreen()
    // Disable right-click, copy, paste, etc.
    disableCheating()
    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange)
    // Listen for beforeunload
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  useEffect(() => {
    if (quiz && !submitted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 0) {
            handleSubmit()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [quiz, submitted])

  const fetchQuiz = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select(`
          *,
          questions (*)
        `)
        .eq('id', quizId)
        .eq('is_public', true)
        .single()

      if (error) throw error

      // Shuffle questions and options
      const shuffledQuestions = shuffleArray([...data.questions])
      const processedQuestions = shuffledQuestions.map(q => ({
        ...q,
        options: shuffleArray([...q.options])
      }))

      setQuiz({
        ...data,
        questions: processedQuestions
      })
      setTimeLeft(data.duration_minutes * 60)
      setAnswers(new Array(processedQuestions.length).fill(-1))
    } catch (error) {
      console.error('Error fetching quiz:', error)
      toast.error('Failed to load quiz')
      router.push('/candidate/quizzes')
    } finally {
      setLoading(false)
    }
  }

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const requestFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
    } catch (error) {
      console.log('Fullscreen not supported or denied')
    }
  }

  const disableCheating = () => {
    // Disable right-click
    document.addEventListener('contextmenu', (e) => e.preventDefault())
    
    // Disable copy, paste, cut
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a')) {
        e.preventDefault()
        toast.error('Copy/paste is disabled during quiz')
      }
    })

    // Disable F12, Ctrl+Shift+I, etc.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault()
        toast.error('Developer tools are disabled during quiz')
      }
    })
  }

  const handleVisibilityChange = () => {
    if (document.hidden) {
      setExitCount(prev => prev + 1)
      if (exitCount >= 2) {
        toast.error('Multiple exits detected. Quiz will be auto-submitted.')
        handleSubmit()
      } else {
        setFullscreenWarning(true)
        setTimeout(() => setFullscreenWarning(false), 3000)
      }
    }
  }

  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    e.preventDefault()
    e.returnValue = 'Are you sure you want to leave? Your progress will be lost.'
  }

  const handleAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[questionIndex] = answerIndex
    setAnswers(newAnswers)
  }

  const handleSubmit = async () => {
    if (submitted) return

    setSubmitted(true)
    
    try {
      // Calculate score
      let score = 0
      let totalMarks = 0

      quiz?.questions.forEach((question, index) => {
        totalMarks += question.marks
        if (answers[index] === question.correct_answer) {
          score += question.marks
        }
      })

      const timeTaken = quiz!.duration_minutes * 60 - timeLeft

      // Save attempt
      const { error } = await supabase
        .from('quiz_attempts')
        .insert({
          user_id: user?.id,
          quiz_id: quizId,
          answers,
          score,
          total_marks: totalMarks,
          time_taken_minutes: Math.floor(timeTaken / 60)
        })

      if (error) throw error

      toast.success('Quiz submitted successfully!')
      router.push(`/candidate/quizzes/${quizId}/result`)
    } catch (error) {
      console.error('Error submitting quiz:', error)
      toast.error('Failed to submit quiz')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Quiz not found</h1>
          <button
            onClick={() => router.push('/candidate/quizzes')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    )
  }

  const currentQ = quiz.questions[currentQuestion]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fullscreen Warning */}
      <AnimatePresence>
        {fullscreenWarning && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white p-4 text-center"
          >
            <AlertTriangle className="w-5 h-5 inline mr-2" />
            Warning: You have left the quiz. Multiple exits will result in auto-submission.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{quiz.title}</h1>
              <p className="text-sm text-gray-600">{quiz.description}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600">
                <span className="mr-2">Question {currentQuestion + 1} of {quiz.questions.length}</span>
              </div>
              <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                timeLeft < 300 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
              }`}>
                <Clock className="w-4 h-4 mr-1" />
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-200 h-2">
        <motion.div
          className="bg-blue-600 h-2"
          initial={{ width: 0 }}
          animate={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-lg shadow p-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQ.question_text}
          </h2>

          <div className="space-y-3">
            {currentQ.options.map((option, index) => (
              <label
                key={index}
                className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                  answers[currentQuestion] === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  type="radio"
                  name={`question_${currentQuestion}`}
                  checked={answers[currentQuestion] === index}
                  onChange={() => handleAnswerChange(currentQuestion, index)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-3 text-gray-900">{option}</span>
              </label>
            ))}
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </button>

          <div className="flex space-x-2">
            {quiz.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`w-8 h-8 rounded-full text-sm font-medium ${
                  index === currentQuestion
                    ? 'bg-blue-600 text-white'
                    : answers[index] !== -1
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestion === quiz.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={submitted}
              className="inline-flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
