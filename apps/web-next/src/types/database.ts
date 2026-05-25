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
          desired_skills: string[] | null
          total_sessions: number
          current_streak: number
          last_session_at: string | null
          onboarding_completed: boolean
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
          desired_skills?: string[] | null
          total_sessions?: number
          current_streak?: number
          last_session_at?: string | null
          onboarding_completed?: boolean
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
          desired_skills?: string[] | null
          total_sessions?: number
          current_streak?: number
          last_session_at?: string | null
          onboarding_completed?: boolean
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
      // ─── NEW TABLES ──────────────────────────────────────────
      assessments: {
        Row: {
          id: string
          user_id: string
          session_type: string
          language: string
          status: string
          current_section: string | null
          company_name: string | null
          total_score: number | null
          max_score: number | null
          percentage: number | null
          iq_score: number | null
          iq_category: string | null
          papi_categories: Json | null
          papi_dimensions: Json | null
          duration_seconds: number | null
          started_at: string
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_type: string
          language?: string
          status?: string
          current_section?: string | null
          company_name?: string | null
          total_score?: number | null
          max_score?: number | null
          percentage?: number | null
          iq_score?: number | null
          iq_category?: string | null
          papi_categories?: Json | null
          papi_dimensions?: Json | null
          duration_seconds?: number | null
          started_at?: string
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_type?: string
          language?: string
          status?: string
          current_section?: string | null
          company_name?: string | null
          total_score?: number | null
          max_score?: number | null
          percentage?: number | null
          iq_score?: number | null
          iq_category?: string | null
          papi_categories?: Json | null
          papi_dimensions?: Json | null
          duration_seconds?: number | null
          started_at?: string
          completed_at?: string | null
          created_at?: string
        }
      }
      assessment_questions: {
        Row: {
          id: string
          assessment_id: string
          question_order: number
          question_text: string
          question_type: string | null
          options: Json | null
          correct_answer: string | null
          explanation: string | null
          category: string | null
          pair_a: string | null
          pair_b: string | null
          papi_category_a: string | null
          papi_category_b: string | null
          created_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          question_order: number
          question_text: string
          question_type?: string | null
          options?: Json | null
          correct_answer?: string | null
          explanation?: string | null
          category?: string | null
          pair_a?: string | null
          pair_b?: string | null
          papi_category_a?: string | null
          papi_category_b?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          question_order?: number
          question_text?: string
          question_type?: string | null
          options?: Json | null
          correct_answer?: string | null
          explanation?: string | null
          category?: string | null
          pair_a?: string | null
          pair_b?: string | null
          papi_category_a?: string | null
          papi_category_b?: string | null
          created_at?: string
        }
      }
      assessment_answers: {
        Row: {
          id: string
          assessment_id: string
          question_id: string
          user_answer: string | null
          selected_pair: string | null
          score: number | null
          is_correct: boolean | null
          duration_seconds: number | null
          created_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          question_id: string
          user_answer?: string | null
          selected_pair?: string | null
          score?: number | null
          is_correct?: boolean | null
          duration_seconds?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          question_id?: string
          user_answer?: string | null
          selected_pair?: string | null
          score?: number | null
          is_correct?: boolean | null
          duration_seconds?: number | null
          created_at?: string
        }
      }
      cv_analyses: {
        Row: {
          id: string
          user_id: string
          file_name: string
          cv_text: string | null
          job_description: string | null
          ats_score: number | null
          keyword_score: number | null
          format_score: number | null
          section_feedback: Json | null
          suggestions: Json | null
          matched_keywords: string[] | null
          missing_keywords: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          file_name: string
          cv_text?: string | null
          job_description?: string | null
          ats_score?: number | null
          keyword_score?: number | null
          format_score?: number | null
          section_feedback?: Json | null
          suggestions?: Json | null
          matched_keywords?: string[] | null
          missing_keywords?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          file_name?: string
          cv_text?: string | null
          job_description?: string | null
          ats_score?: number | null
          keyword_score?: number | null
          format_score?: number | null
          section_feedback?: Json | null
          suggestions?: Json | null
          matched_keywords?: string[] | null
          missing_keywords?: string[] | null
          created_at?: string
        }
      }
      cv_builds: {
        Row: {
          id: string
          user_id: string
          title: string
          template: string
          personal_info: Json
          summary: string | null
          experience: Json
          education: Json
          skills: Json
          projects: Json
          certifications: Json
          custom_sections: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          template?: string
          personal_info?: Json
          summary?: string | null
          experience?: Json
          education?: Json
          skills?: Json
          projects?: Json
          certifications?: Json
          custom_sections?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          template?: string
          personal_info?: Json
          summary?: string | null
          experience?: Json
          education?: Json
          skills?: Json
          projects?: Json
          certifications?: Json
          custom_sections?: Json
          created_at?: string
          updated_at?: string
        }
      }
      job_listings: {
        Row: {
          id: string
          user_id: string
          external_id: string | null
          title: string
          company: string | null
          location: string | null
          job_type: string | null
          description: string | null
          requirements: string[] | null
          salary_range: string | null
          apply_url: string | null
          source: string | null
          match_score: number | null
          match_breakdown: Json | null
          is_saved: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          external_id?: string | null
          title: string
          company?: string | null
          location?: string | null
          job_type?: string | null
          description?: string | null
          requirements?: string[] | null
          salary_range?: string | null
          apply_url?: string | null
          source?: string | null
          match_score?: number | null
          match_breakdown?: Json | null
          is_saved?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          external_id?: string | null
          title?: string
          company?: string | null
          location?: string | null
          job_type?: string | null
          description?: string | null
          requirements?: string[] | null
          salary_range?: string | null
          apply_url?: string | null
          source?: string | null
          match_score?: number | null
          match_breakdown?: Json | null
          is_saved?: boolean
          created_at?: string
        }
      }
      job_applications: {
        Row: {
          id: string
          user_id: string
          job_listing_id: string | null
          title: string
          company: string | null
          status: string
          notes: string | null
          applied_at: string | null
          next_action: string | null
          deadline: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_listing_id?: string | null
          title: string
          company?: string | null
          status?: string
          notes?: string | null
          applied_at?: string | null
          next_action?: string | null
          deadline?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          job_listing_id?: string | null
          title?: string
          company?: string | null
          status?: string
          notes?: string | null
          applied_at?: string | null
          next_action?: string | null
          deadline?: string | null
          created_at?: string
          updated_at?: string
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
