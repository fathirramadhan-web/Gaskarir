import { createClient } from '@supabase/supabase-js'
import type { CVBuildData, Database } from '@/types'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export const CVBuilderService = {
  // ─── CV Analysis ──────────────────────────────────────────
  async saveAnalysis(userId: string, data: {
    fileName: string
    cvText: string
    jobDescription?: string
    atsScore: number
    keywordScore: number
    formatScore: number
    sectionFeedback: unknown
    suggestions: unknown
    matchedKeywords: string[]
    missingKeywords: string[]
  }) {
    const { data: result, error } = await supabase
      .from('cv_analyses')
      .insert({
        user_id: userId,
        file_name: data.fileName,
        cv_text: data.cvText,
        job_description: data.jobDescription || null,
        ats_score: data.atsScore,
        keyword_score: data.keywordScore,
        format_score: data.formatScore,
        section_feedback: data.sectionFeedback as Database['public']['Tables']['cv_analyses']['Insert']['section_feedback'],
        suggestions: data.suggestions as Database['public']['Tables']['cv_analyses']['Insert']['suggestions'],
        matched_keywords: data.matchedKeywords,
        missing_keywords: data.missingKeywords,
      })
      .select()
      .single()

    if (error) throw error
    return result
  },

  async listAnalyses(userId: string) {
    const { data, error } = await supabase
      .from('cv_analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  // ─── CV Builds ────────────────────────────────────────────
  async createBuild(userId: string, buildData: Partial<CVBuildData>) {
    const { data, error } = await supabase
      .from('cv_builds')
      .insert({
        user_id: userId,
        title: buildData.title || 'Untitled CV',
        template: buildData.template || 'professional',
        personal_info: buildData.personalInfo as Database['public']['Tables']['cv_builds']['Insert']['personal_info'] || {},
        summary: buildData.summary || null,
        experience: buildData.experience as Database['public']['Tables']['cv_builds']['Insert']['experience'] || [],
        education: buildData.education as Database['public']['Tables']['cv_builds']['Insert']['education'] || [],
        skills: buildData.skills as Database['public']['Tables']['cv_builds']['Insert']['skills'] || [],
        projects: buildData.projects as Database['public']['Tables']['cv_builds']['Insert']['projects'] || [],
        certifications: buildData.certifications as Database['public']['Tables']['cv_builds']['Insert']['certifications'] || [],
        custom_sections: buildData.custom_sections as Database['public']['Tables']['cv_builds']['Insert']['custom_sections'] || [],
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async listBuilds(userId: string) {
    const { data, error } = await supabase
      .from('cv_builds')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getBuild(buildId: string) {
    const { data, error } = await supabase
      .from('cv_builds')
      .select('*')
      .eq('id', buildId)
      .single()

    if (error) throw error
    return data
  },

  async updateBuild(buildId: string, buildData: Partial<CVBuildData>) {
    const updatePayload: Record<string, unknown> = { updated_at: new Date().toISOString() }
    
    if (buildData.title !== undefined) updatePayload.title = buildData.title
    if (buildData.template !== undefined) updatePayload.template = buildData.template
    if (buildData.personalInfo !== undefined) updatePayload.personal_info = buildData.personalInfo
    if (buildData.summary !== undefined) updatePayload.summary = buildData.summary
    if (buildData.experience !== undefined) updatePayload.experience = buildData.experience
    if (buildData.education !== undefined) updatePayload.education = buildData.education
    if (buildData.skills !== undefined) updatePayload.skills = buildData.skills
    if (buildData.projects !== undefined) updatePayload.projects = buildData.projects
    if (buildData.certifications !== undefined) updatePayload.certifications = buildData.certifications
    if (buildData.custom_sections !== undefined) updatePayload.custom_sections = buildData.custom_sections

    const { data, error } = await supabase
      .from('cv_builds')
      .update(updatePayload)
      .eq('id', buildId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteBuild(buildId: string) {
    const { error } = await supabase
      .from('cv_builds')
      .delete()
      .eq('id', buildId)

    if (error) throw error
  },
}
