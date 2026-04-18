export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          email: string | null
          preferred_language: string
          experience_level: string
          education: string | null
          career_targets: string | null
          skills: string[] | null
          total_sessions: number
          current_streak: number
          last_session_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          email?: string | null
          preferred_language?: string
          experience_level?: string
          education?: string | null
          career_targets?: string | null
          skills?: string[] | null
          total_sessions?: number
          current_streak?: number
          last_session_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          email?: string | null
          preferred_language?: string
          experience_level?: string
          education?: string | null
          career_targets?: string | null
          skills?: string[] | null
          total_sessions?: number
          current_streak?: number
          last_session_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      resumes: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_url: string
          extracted_text: string | null
          extracted_skills: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          file_name: string
          file_url: string
          extracted_text?: string | null
          extracted_skills?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          file_name?: string
          file_url?: string
          extracted_text?: string | null
          extracted_skills?: Json | null
          created_at?: string
        }
      }
      interviews: {
        Row: {
          id: string
          user_id: string
          resume_id: string | null
          job_title: string
          company_name: string | null
          industry: string
          seniority_level: string
          job_description: string | null
          interview_type: string
          status: string
          question_count: number
          current_question: number
          duration_seconds: number | null
          started_at: string | null
          completed_at: string | null
          language: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          resume_id?: string | null
          job_title: string
          company_name?: string | null
          industry: string
          seniority_level?: string
          job_description?: string | null
          interview_type?: string
          status?: string
          question_count?: number
          current_question?: number
          duration_seconds?: number | null
          started_at?: string | null
          completed_at?: string | null
          language?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          resume_id?: string | null
          job_title?: string
          company_name?: string | null
          industry?: string
          seniority_level?: string
          job_description?: string | null
          interview_type?: string
          status?: string
          question_count?: number
          current_question?: number
          duration_seconds?: number | null
          started_at?: string | null
          completed_at?: string | null
          language?: string | null
          created_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          interview_id: string
          question_order: number
          question_text: string
          question_type: string
          audio_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          question_order: number
          question_text: string
          question_type?: string
          audio_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          interview_id?: string
          question_order?: number
          question_text?: string
          question_type?: string
          audio_url?: string | null
          created_at?: string
        }
      }
      answers: {
        Row: {
          id: string
          question_id: string
          interview_id: string
          transcript: string
          audio_url: string | null
          duration_seconds: number | null
          filler_word_count: number
          words_per_minute: number | null
          created_at: string
        }
        Insert: {
          id?: string
          question_id: string
          interview_id: string
          transcript: string
          audio_url?: string | null
          duration_seconds?: number | null
          filler_word_count?: number
          words_per_minute?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          question_id?: string
          interview_id?: string
          transcript?: string
          audio_url?: string | null
          duration_seconds?: number | null
          filler_word_count?: number
          words_per_minute?: number | null
          created_at?: string
        }
      }
      results: {
        Row: {
          id: string
          interview_id: string
          user_id: string
          overall_score: number
          situation_score: number
          task_score: number
          action_score: number
          result_score: number
          communication_score: number
          problem_solving_score: number
          leadership_score: number
          adaptability_score: number
          filler_words_level: string
          pacing_level: string
          skill_radar: Json | null
          ai_summary: string | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          user_id: string
          overall_score: number
          situation_score?: number
          task_score?: number
          action_score?: number
          result_score?: number
          communication_score?: number
          problem_solving_score?: number
          leadership_score?: number
          adaptability_score?: number
          filler_words_level?: string
          pacing_level?: string
          skill_radar?: Json | null
          ai_summary?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          interview_id?: string
          user_id?: string
          overall_score?: number
          situation_score?: number
          task_score?: number
          action_score?: number
          result_score?: number
          communication_score?: number
          problem_solving_score?: number
          leadership_score?: number
          adaptability_score?: number
          filler_words_level?: string
          pacing_level?: string
          skill_radar?: Json | null
          ai_summary?: string | null
          created_at?: string
        }
      }
      question_reviews: {
        Row: {
          id: string
          result_id: string
          question_text: string
          user_answer_summary: string
          example_answer: string
          created_at: string
        }
        Insert: {
          id?: string
          result_id: string
          question_text: string
          user_answer_summary: string
          example_answer: string
          created_at?: string
        }
        Update: {
          id?: string
          result_id?: string
          question_text?: string
          user_answer_summary?: string
          example_answer?: string
          created_at?: string
        }
      }
      feedback_items: {
        Row: {
          id: string
          result_id: string
          priority: number
          title: string
          description: string
          category: string
          created_at: string
        }
        Insert: {
          id?: string
          result_id: string
          priority: number
          title: string
          description: string
          category?: string
          created_at?: string
        }
        Update: {
          id?: string
          result_id?: string
          priority?: number
          title?: string
          description?: string
          category?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
