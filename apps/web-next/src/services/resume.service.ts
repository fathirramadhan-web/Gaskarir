import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types'

type ResumeRow = Database['public']['Tables']['resumes']['Row']

export class ResumeService {
  /**
   * List all resumes for a user
   */
  static async listResumes(userId: string): Promise<ResumeRow[]> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data || []) as ResumeRow[]
  }

  /**
   * Get a single resume by ID (with ownership check)
   */
  static async getResume(resumeId: string, userId: string): Promise<ResumeRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', userId)
      .single()

    if (error) throw error
    if (!data) throw new Error('Resume not found')
    return data as ResumeRow
  }

  /**
   * Upload a resume file to storage and create a database record
   */
  static async uploadResume(userId: string, file: File): Promise<ResumeRow> {
    const supabase = await createClient()

    // Upload file to Supabase Storage
    const filePath = `${userId}/${Date.now()}_${file.name}`
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    // Create database record
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('resumes')
      .insert({
        user_id: userId,
        file_name: file.name,
        file_url: filePath,
      })
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Failed to create resume record')
    return data as ResumeRow
  }

  /**
   * Update a resume with extracted text/skills (called after AI processing)
   */
  static async updateExtractedData(
    resumeId: string,
    extractedText: string,
    extractedSkills: string[]
  ): Promise<ResumeRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('resumes')
      .update({
        extracted_text: extractedText,
        extracted_skills: extractedSkills,
      })
      .eq('id', resumeId)
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Resume not found')
    return data as ResumeRow
  }

  /**
   * Delete a resume and its storage file
   */
  static async deleteResume(resumeId: string, userId: string) {
    const supabase = await createClient()

    // Get the resume to find the file path (with ownership check)
    const resume = await this.getResume(resumeId, userId)

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('resumes')
      .remove([resume.file_url])

    if (storageError) throw storageError

    // Delete database record
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('resumes')
      .delete()
      .eq('id', resumeId)

    if (error) throw error
  }
}
