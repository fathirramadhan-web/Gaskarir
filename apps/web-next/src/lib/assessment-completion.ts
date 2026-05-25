import { getAssessmentDurationForCompletion } from '@/lib/assessment-time'
import { AssessmentService } from '@/services/assessment.service'

export async function completeAssessment(assessment: any) {
  const durationSeconds = getAssessmentDurationForCompletion(
    assessment.session_type,
    assessment.created_at || assessment.started_at
  )

  const results: Record<string, unknown> = { durationSeconds }

  if (assessment.session_type === 'working_principle' || assessment.session_type === 'unified') {
    const wpQuestions = assessment.session_type === 'unified'
      ? assessment.questions.filter((q: any) => q.category === 'working_principle')
      : assessment.questions

    const wpAnswers = assessment.session_type === 'unified'
      ? assessment.answers.filter((a: any) => wpQuestions.some((q: any) => q.id === a.question_id))
      : assessment.answers

    const totalScore = wpAnswers.reduce((sum: number, a: any) => sum + (a.score || 0), 0)
    const maxScore = wpQuestions.length * 100
    results.totalScore = totalScore
    results.percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 0
  }

  if (assessment.session_type === 'cognitive_iq' || assessment.session_type === 'unified') {
    const iqQuestions = assessment.session_type === 'unified'
      ? assessment.questions.filter((q: any) => q.category === 'cognitive_iq')
      : assessment.questions

    const iqAnswers = assessment.session_type === 'unified'
      ? assessment.answers.filter((a: any) => iqQuestions.some((q: any) => q.id === a.question_id))
      : assessment.answers

    const correctCount = iqAnswers.filter((a: any) => a.is_correct).length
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
      ? assessment.answers.filter((a: any) => {
          const q = assessment.questions.find((question: any) => question.id === a.question_id)
          return q?.category === 'papi_kostick' || (q?.papi_category_a && q?.papi_category_b)
        })
      : assessment.answers

    const answersWithCategories = papiAnswers.map((a: any) => {
      const q = assessment.questions.find((question: any) => question.id === a.question_id)
      return {
        papi_category_a: q?.papi_category_a || '',
        papi_category_b: q?.papi_category_b || '',
        selected_pair: a.selected_pair || 'a',
      }
    })
    results.papiCategories = AssessmentService.calculatePAPI(answersWithCategories)
  }

  return AssessmentService.complete(assessment.id, results as any)
}
