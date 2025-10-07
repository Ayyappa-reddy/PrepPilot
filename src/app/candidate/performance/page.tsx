'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Clock, 
  Target, 
  Award, 
  BookOpen
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface PerformanceData {
  totalQuizzes: number
  averageScore: number
  totalTimeSpent: number
  accuracyByTopic: { topic: string; accuracy: number }[]
  weeklyProgress: { week: string; score: number }[]
  recentAttempts: {
    quiz_title: string
    score: number
    total_marks: number
    submitted_at: string
  }[]
}

export default function PerformancePage() {
  const { user } = useAuth()
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPerformanceData()
  }, [])

  const fetchPerformanceData = async () => {
    try {
      // Fetch user's quiz attempts with quiz details
      const { data: attempts, error } = await supabase
        .from('quiz_attempts')
        .select(`
          *,
          quiz:quizzes(title, type, topic)
        `)
        .eq('user_id', user?.id)
        .order('submitted_at', { ascending: false })

      if (error) throw error

      // Process data
      const totalQuizzes = attempts?.length || 0
      const averageScore = attempts?.length 
        ? Math.round(attempts.reduce((sum: number, attempt: { score: number; total_marks: number }) => sum + (attempt.score / attempt.total_marks) * 100, 0) / attempts.length)
        : 0
      const totalTimeSpent = attempts?.reduce((sum, attempt) => sum + attempt.time_taken_minutes, 0) || 0

      // Group by topic
      const topicMap = new Map()
      attempts?.forEach(attempt => {
        const topic = attempt.quiz.topic || 'General'
        if (!topicMap.has(topic)) {
          topicMap.set(topic, { total: 0, correct: 0 })
        }
        topicMap.get(topic).total += attempt.total_marks
        topicMap.get(topic).correct += attempt.score
      })

      const accuracyByTopic = Array.from(topicMap.entries()).map(([topic, data]) => ({
        topic,
        accuracy: Math.round((data.correct / data.total) * 100)
      }))

      // Weekly progress (last 8 weeks)
      const weeklyData = new Map()
      attempts?.forEach(attempt => {
        const week = new Date(attempt.submitted_at).toISOString().slice(0, 10)
        if (!weeklyData.has(week)) {
          weeklyData.set(week, [])
        }
        weeklyData.get(week).push((attempt.score / attempt.total_marks) * 100)
      })

      const weeklyProgress = Array.from(weeklyData.entries())
        .map(([week, scores]) => ({
          week: new Date(week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: Math.round(scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length)
        }))
        .sort((a, b) => new Date(a.week).getTime() - new Date(b.week).getTime())
        .slice(-8)

      setPerformanceData({
        totalQuizzes,
        averageScore,
        totalTimeSpent,
        accuracyByTopic,
        weeklyProgress,
        recentAttempts: attempts?.slice(0, 5).map(attempt => ({
          quiz_title: attempt.quiz.title,
          score: attempt.score,
          total_marks: attempt.total_marks,
          submitted_at: attempt.submitted_at
        })) || []
      })
    } catch (error) {
      console.error('Error fetching performance data:', error)
    } finally {
      setLoading(false)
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
          <h1 className="text-3xl font-bold text-gray-900">Performance Tracker</h1>
          <p className="text-gray-600 mt-2">Track your GATE preparation progress</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Quizzes</p>
                <p className="text-2xl font-semibold text-gray-900">{performanceData?.totalQuizzes || 0}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className="text-2xl font-semibold text-gray-900">{performanceData?.averageScore || 0}%</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Time Spent</p>
                <p className="text-2xl font-semibold text-gray-900">{performanceData?.totalTimeSpent || 0}m</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Award className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Best Score</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {performanceData?.recentAttempts.length 
                    ? Math.max(...performanceData.recentAttempts.map(a => Math.round((a.score / a.total_marks) * 100)))
                    : 0}%
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Weekly Progress Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData?.weeklyProgress || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Topic-wise Accuracy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Accuracy by Topic</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData?.accuracyByTopic || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="topic" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Recent Attempts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Attempts</h3>
          <div className="space-y-3">
            {performanceData?.recentAttempts.map((attempt, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{attempt.quiz_title}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(attempt.submitted_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {Math.round((attempt.score / attempt.total_marks) * 100)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {attempt.score}/{attempt.total_marks} marks
                  </p>
                </div>
              </div>
            ))}
            {(!performanceData?.recentAttempts.length) && (
              <p className="text-gray-500 text-center py-8">No attempts yet</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
