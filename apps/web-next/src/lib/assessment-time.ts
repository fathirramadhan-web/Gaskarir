export const ASSESSMENT_SECTION_ORDER = [
  'working_principle',
  'cognitive_iq',
  'papi_kostick',
] as const

export const ASSESSMENT_SECTION_LIMIT_SECONDS: Record<string, number> = {
  working_principle: 15 * 60,
  cognitive_iq: 12 * 60,
  papi_kostick: 25 * 60,
}

type AssessmentTimingInput = {
  sessionType?: string | null
  currentSection?: string | null
  startedAt?: string | null
  now?: Date
}

export function getAssessmentLimitSeconds(sessionType?: string | null) {
  if (sessionType === 'unified') {
    return ASSESSMENT_SECTION_ORDER.reduce(
      (total, section) => total + ASSESSMENT_SECTION_LIMIT_SECONDS[section],
      0
    )
  }

  return ASSESSMENT_SECTION_LIMIT_SECONDS[sessionType || ''] || 0
}

export function getElapsedAssessmentSeconds(startedAt?: string | null, now = new Date()) {
  if (!startedAt) return 0

  const startedTime = new Date(startedAt).getTime()
  if (!Number.isFinite(startedTime)) return 0

  return Math.max(0, Math.floor((now.getTime() - startedTime) / 1000))
}

export function getAssessmentTiming({
  sessionType,
  currentSection,
  startedAt,
  now = new Date(),
}: AssessmentTimingInput) {
  const elapsedSeconds = getElapsedAssessmentSeconds(startedAt, now)

  if (sessionType !== 'unified') {
    const totalLimitSeconds = getAssessmentLimitSeconds(sessionType)
    const totalRemainingSeconds = totalLimitSeconds
      ? Math.max(0, totalLimitSeconds - elapsedSeconds)
      : null
    const sectionRemainingSeconds = totalRemainingSeconds

    return {
      currentSection: sessionType || 'working_principle',
      currentSectionStartedAt: startedAt || null,
      elapsedSeconds,
      expired: totalRemainingSeconds === 0,
      sectionElapsedSeconds: totalLimitSeconds
        ? Math.min(elapsedSeconds, totalLimitSeconds)
        : elapsedSeconds,
      sectionRemainingSeconds,
      totalLimitSeconds,
      totalRemainingSeconds,
    }
  }

  const startIndex = Math.max(
    0,
    ASSESSMENT_SECTION_ORDER.indexOf(
      (currentSection || ASSESSMENT_SECTION_ORDER[0]) as (typeof ASSESSMENT_SECTION_ORDER)[number]
    )
  )
  const remainingLimitSeconds = ASSESSMENT_SECTION_ORDER
    .slice(startIndex)
    .reduce((total, section) => total + ASSESSMENT_SECTION_LIMIT_SECONDS[section], 0)
  const totalLimitSeconds = remainingLimitSeconds
  const totalRemainingSeconds = Math.max(0, remainingLimitSeconds - elapsedSeconds)
  const startedTime = startedAt ? new Date(startedAt).getTime() : Number.NaN
  let elapsedBeforeSection = 0

  for (let index = startIndex; index < ASSESSMENT_SECTION_ORDER.length; index++) {
    const section = ASSESSMENT_SECTION_ORDER[index]
    const sectionLimit = ASSESSMENT_SECTION_LIMIT_SECONDS[section]
    const sectionEnd = elapsedBeforeSection + sectionLimit

    if (elapsedSeconds < sectionEnd) {
      return {
        currentSection: section,
        currentSectionStartedAt: Number.isFinite(startedTime)
          ? new Date(startedTime + elapsedBeforeSection * 1000).toISOString()
          : startedAt || null,
        elapsedSeconds,
        expired: false,
        sectionElapsedSeconds: elapsedSeconds - elapsedBeforeSection,
        sectionRemainingSeconds: sectionEnd - elapsedSeconds,
        totalLimitSeconds,
        totalRemainingSeconds,
      }
    }

    elapsedBeforeSection = sectionEnd
  }

  const lastSection = ASSESSMENT_SECTION_ORDER[ASSESSMENT_SECTION_ORDER.length - 1]

  return {
    currentSection: lastSection,
    currentSectionStartedAt: Number.isFinite(startedTime)
      ? new Date(startedTime + (remainingLimitSeconds - ASSESSMENT_SECTION_LIMIT_SECONDS[lastSection]) * 1000).toISOString()
      : startedAt || null,
    elapsedSeconds,
    expired: true,
    sectionElapsedSeconds: ASSESSMENT_SECTION_LIMIT_SECONDS[lastSection],
    sectionRemainingSeconds: 0,
    totalLimitSeconds,
    totalRemainingSeconds: 0,
  }
}

export function getAssessmentDurationForCompletion(
  sessionType?: string | null,
  startedAt?: string | null,
  now = new Date()
) {
  const elapsedSeconds = getElapsedAssessmentSeconds(startedAt, now)
  const limitSeconds = getAssessmentLimitSeconds(sessionType)

  return limitSeconds ? Math.min(elapsedSeconds, limitSeconds) : elapsedSeconds
}

export function getAssessmentQuestionSection(
  question: { category?: string | null } | null | undefined,
  sessionType?: string | null
) {
  if (sessionType === 'unified') {
    return question?.category || 'working_principle'
  }

  return sessionType || question?.category || 'working_principle'
}
