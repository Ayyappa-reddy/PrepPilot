'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, BookOpen, Users, Play, Lock, Calendar } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import toast from 'react-hot-toast'

interface Quiz {
  id: string
  title: string
  description: string
  type: 'daily' | 'weekly' | 'topic'
  topic?: string
  duration_minutes: number
  max_attempts: number
  is_public: boolean
  is_scheduled: boolean
  release_date?: string
  created_at: string
  questions_count?: number
  user_attempts?: number
  can_attempt: boolean
  is_available: boolean
}

export default function CandidateQuizzesPage() {
  const { user } = useAuth()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuizzes()
  }, [])

  const fetchQuizzes = async () => {
    try {
      // Fetch public quizzes
      const { data: quizzesData, error: quizzesError } = await supabase
        .from('quizzes')
        .select(`
          *,
          questions:questions(count)
        `)
        .eq('is_public', true)
        .order('created_at', { ascending: false })

      if (quizzesError) throw quizzesError

      // Fetch user attempts for each quiz
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('quiz_attempts')
        .select('quiz_id')
        .eq('user_id', user?.id)

      if (attemptsError) throw attemptsError

      // Create attempts map
      const attemptsMap = new Map()
      attemptsData?.forEach(attempt => {
        const count = attemptsMap.get(attempt.quiz_id) || 0
        attemptsMap.set(attempt.quiz_id, count + 1)
      })

      // Process quizzes
      const processedQuizzes = quizzesData?.map(quiz => {
        const userAttempts = attemptsMap.get(quiz.id) || 0
        const now = new Date()
        const releaseDate = quiz.release_date ? new Date(quiz.release_date) : null
        
        return {
          ...quiz,
          questions_count: quiz.questions?.[0]?.count || 0,
          user_attempts: userAttempts,
          can_attempt: userAttempts < quiz.max_attempts,
          is_available: !quiz.is_scheduled || (releaseDate && now >= releaseDate)
        }
      }) || []

      setQuizzes(processedQuizzes)
    } catch (error) {
      console.error('Error fetching quizzes:', error)
      toast.error('Failed to fetch quizzes')
    } finally {
      setLoading(false)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-100 text-blue-800'
      case 'weekly': return 'bg-green-100 text-green-800'
      case 'topic': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusInfo = (quiz: Quiz) => {
    if (!quiz.is_available) {
      return {
        text: 'Scheduled',
        color: 'bg-yellow-100 text-yellow-800',
        icon: Calendar
      }
    }
    
    if (!quiz.can_attempt) {
      return {
        text: 'Max Attempts Reached',
        color: 'bg-red-100 text-red-800',
        icon: Lock
      }
    }
    
    return {
      text: 'Available',
      color: 'bg-green-100 text-green-800',
      icon: Play
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Available Quizzes</h1>
          <p className="text-gray-600 mt-2">Take quizzes to test your GATE preparation</p>
        </div>

        {/* Quizzes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz, index) => {
            const statusInfo = getStatusInfo(quiz)
            const StatusIcon = statusInfo.icon

            return (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                      <p className="text-gray-600 text-sm mb-3">{quiz.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(quiz.type)}`}>
                      {quiz.type}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      {quiz.duration_minutes} minutes
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <BookOpen className="w-4 h-4 mr-2" />
                      {quiz.questions_count} questions
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      {quiz.user_attempts || 0} / {quiz.max_attempts} attempts
                    </div>
                    {quiz.topic && (
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="w-4 h-4 mr-2">📚</span>
                        {quiz.topic}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <StatusIcon className="w-4 h-4 mr-2" />
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.text}
                      </span>
                    </div>
                    
                    {quiz.is_available && quiz.can_attempt ? (
                      <Link
                        href={`/candidate/quizzes/${quiz.id}/attempt`}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Quiz
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="inline-flex items-center px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        {quiz.can_attempt ? 'Not Available' : 'Max Attempts'}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {quizzes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes available</h3>
            <p className="text-gray-600">Check back later for new quizzes</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
