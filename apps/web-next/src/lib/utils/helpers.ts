/**
 * Shared utility/helper functions
 */

/**
 * Format a date to localized Indonesian string
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Format seconds to MM:SS display
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * Truncate text to a specified length with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * Conditionally join class names (simple alternative to clsx)
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

/**
 * Generate a random color from the Neo Brutalist palette
 */
export function getRandomAccentColor(): string {
  const colors = [
    '#FF00FF', '#00FFFF', '#FFFF00', '#00FF00',
    '#FF5AF9', '#FFD700', '#00E5FF',
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}
