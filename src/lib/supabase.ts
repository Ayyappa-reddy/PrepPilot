import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'admin' | 'candidate'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          role: 'admin' | 'candidate'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'admin' | 'candidate'
          created_at?: string
          updated_at?: string
        }
      }
      quizzes: {
        Row: {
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
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          type: 'daily' | 'weekly' | 'topic'
          topic?: string
          duration_minutes: number
          max_attempts?: number
          is_public?: boolean
          is_scheduled?: boolean
          release_date?: string
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          type?: 'daily' | 'weekly' | 'topic'
          topic?: string
          duration_minutes?: number
          max_attempts?: number
          is_public?: boolean
          is_scheduled?: boolean
          release_date?: string
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          quiz_id: string
          question_text: string
          options: string[]
          correct_answer: number
          explanation: string
          marks: number
          created_at: string
        }
        Insert: {
          id?: string
          quiz_id: string
          question_text: string
          options: string[]
          correct_answer: number
          explanation: string
          marks?: number
          created_at?: string
        }
        Update: {
          id?: string
          quiz_id?: string
          question_text?: string
          options?: string[]
          correct_answer?: number
          explanation?: string
          marks?: number
          created_at?: string
        }
      }
      quiz_attempts: {
        Row: {
          id: string
          user_id: string
          quiz_id: string
          answers: number[]
          score: number
          total_marks: number
          time_taken_minutes: number
          submitted_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quiz_id: string
          answers: number[]
          score: number
          total_marks: number
          time_taken_minutes: number
          submitted_at: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quiz_id?: string
          answers?: number[]
          score?: number
          total_marks?: number
          time_taken_minutes?: number
          submitted_at?: string
          created_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          user_id: string
          message: string
          is_resolved: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          message: string
          is_resolved?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          message?: string
          is_resolved?: boolean
          created_at?: string
        }
      }
    }
  }
}
