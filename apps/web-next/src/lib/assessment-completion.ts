import { getAssessmentDurationForCompletion } from '@/lib/assessment-time'
import { AssessmentService } from '@/services/assessment.service'
import type { AssessmentSessionType } from '@/types'

interface AssessmentQuestionShape {
  id: string
  category?: string | null
  papi_category_a?: string | null
  papi_category_b?: string | null
}

interface AssessmentAnswerShape {
  question_id: string
  score?: number | null
  is_correct?: boolean | null
  selected_pair?: 'a' | 'b' | null
}

interface AssessmentInput {
  id: string
  session_type: AssessmentSessionType
  created_at?: string | null
  started_at?: string | null
  questions?: AssessmentQuestionShape[]
  answers?: AssessmentAnswerShape[]
}

export async function completeAssessment(assessment: AssessmentInput) {
  const durationSeconds = getAssessmentDurationForCompletion(
    assessment.session_type,
    assessment.created_at || assessment.started_at
  )

  const results: Record<string, unknown> = { durationSeconds }

  const questions = assessment.questions ?? []
  const answers = assessment.answers ?? []

  if (assessment.session_type === 'working_principle' || assessment.session_type === 'unified') {
    const wpQuestions = assessment.session_type === 'unified'
      ? questions.filter((q) => q.category === 'working_principle')
      : questions

    const wpAnswers = assessment.session_type === 'unified'
      ? answers.filter((a) => wpQuestions.some((q) => q.id === a.question_id))
      : answers

    const totalScore = wpAnswers.reduce((sum, a) => sum + (a.score || 0), 0)
    const maxScore = wpQuestions.length * 100
    results.totalScore = totalScore
    results.percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 0
  }

  if (assessment.session_type === 'cognitive_iq' || assessment.session_type === 'unified') {
    const iqQuestions = assessment.session_type === 'unified'
      ? questions.filter((q) => q.category === 'cognitive_iq')
      : questions

    const iqAnswers = assessment.session_type === 'unified'
      ? answers.filter((a) => iqQuestions.some((q) => q.id === a.question_id))
      : answers

    const correctCount = iqAnswers.filter((a) => a.is_correct).length
    const iqResult = AssessmentService.calculateIQ(correctCount, iqQuestions.length || 40)
    results.iqScore = iqResult.iq
    results.iqCategory = iqResult.category

    if (assessment.session_type === 'cognitive_iq') {
      results.totalScore = correctCount
      results.percentage = iqQuestions.length > 0 ? Math.round((correctCount / iqQuestions.length) * 1000) / 10 : 0
    }
  }

  if (assessment.session_type === 'papi_kostick' || assessment.session_type === 'unified') {
    const papiAnswers = assessment.session_type === 'unified'
      ? answers.filter((a) => {
          const q = questions.find((question) => question.id === a.question_id)
          return q?.category === 'papi_kostick' || (q?.papi_category_a && q?.papi_category_b)
        })
      : answers

    const answersWithCategories = papiAnswers.map((a) => {
      const q = questions.find((question) => question.id === a.question_id)
      return {
        papi_category_a: q?.papi_category_a || '',
        papi_category_b: q?.papi_category_b || '',
        selected_pair: a.selected_pair || 'a',
      }
    })
    results.papiCategories = AssessmentService.calculatePAPI(answersWithCategories)
  }

  return AssessmentService.complete(assessment.id, {
    totalScore: results.totalScore as number | undefined,
    percentage: results.percentage as number | undefined,
    iqScore: results.iqScore as number | undefined,
    iqCategory: results.iqCategory as string | undefined,
    papiCategories: results.papiCategories as Record<string, number> | undefined,
    papiDimensions: results.papiDimensions as Record<string, unknown> | undefined,
    durationSeconds,
  })
}
