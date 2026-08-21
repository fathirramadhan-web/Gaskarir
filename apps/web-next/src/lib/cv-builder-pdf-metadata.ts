import { deflateSync, inflateSync } from 'node:zlib'

const CV_BUILDER_TEXT_PREFIX = 'GASKARIRCVTEXTZ64:'
const LEGACY_CV_BUILDER_TEXT_PREFIXES = [
  'GASKARIR_CV_TEXT_B64:',
  'GASKARIRCVTEXTB64:',
]

export function encodeCvBuilderTextForPdfMetadata(text: string) {
  const encoded = deflateSync(Buffer.from(text, 'utf8')).toString('base64')
  return `${CV_BUILDER_TEXT_PREFIX}${encoded.match(/.{1,72}/g)?.join('\n') || ''}`
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings)
  return []
}

function extractEncodedPayload(text: string, startIndex: number) {
  let encoded = ''
  let hasStarted = false

  for (let index = startIndex; index < text.length; index++) {
    const char = text[index]

    if (/^[A-Za-z0-9+/=]$/.test(char)) {
      encoded += char
      hasStarted = true
      continue
    }

    if (char === '\\' || /\s/.test(char)) {
      continue
    }

    if (hasStarted) {
      break
    }
  }

  return encoded
}

function decodeMarkedText(text: string, prefix: string, compressed: boolean) {
  const markerIndex = text.indexOf(prefix)

  if (markerIndex < 0) return ''

  const encoded = extractEncodedPayload(text, markerIndex + prefix.length)

  if (!encoded) return ''

  try {
    const buffer = Buffer.from(encoded, 'base64')
    return (compressed ? inflateSync(buffer) : buffer).toString('utf8').trim()
  } catch {
    return ''
  }
}

export function decodeCvBuilderTextFromPdfMetadata(value: unknown) {
  for (const text of collectStrings(value)) {
    const compressedText = decodeMarkedText(text, CV_BUILDER_TEXT_PREFIX, true)
    if (compressedText) return compressedText

    for (const prefix of LEGACY_CV_BUILDER_TEXT_PREFIXES) {
      const legacyText = decodeMarkedText(text, prefix, false)
      if (legacyText) return legacyText
    }
  }

  return ''
}

function encodeUtf16Be(value: string) {
  const buffer = Buffer.alloc(value.length * 2)
  for (let index = 0; index < value.length; index++) {
    buffer.writeUInt16BE(value.charCodeAt(index), index * 2)
  }
  return buffer
}

function decodeUtf16Be(buffer: Buffer, offset = 0) {
  let text = ''
  for (let index = offset; index + 1 < buffer.length; index += 2) {
    text += String.fromCharCode(buffer.readUInt16BE(index))
  }
  return text
}

function collectPdfHexStrings(rawPdfText: string) {
  const candidates: string[] = []
  const hexStringPattern = /<([0-9A-Fa-f\s]{32,})>/g
  let match: RegExpExecArray | null

  while ((match = hexStringPattern.exec(rawPdfText)) !== null) {
    const hex = match[1].replace(/\s+/g, '')
    if (hex.length % 2 !== 0) continue

    try {
      const buffer = Buffer.from(hex, 'hex')
      candidates.push(buffer.toString('utf8'))

      if (buffer[0] === 0xfe && buffer[1] === 0xff) {
        candidates.push(decodeUtf16Be(buffer.subarray(2)))
      } else {
        candidates.push(decodeUtf16Be(buffer))
      }
    } catch {
      // Ignore malformed PDF hex strings and keep scanning.
    }
  }

  return candidates
}

function collectPdfUtf16BeCandidates(buffer: Buffer) {
  const prefixes = [CV_BUILDER_TEXT_PREFIX, ...LEGACY_CV_BUILDER_TEXT_PREFIXES]
  const candidates: string[] = []

  for (const prefix of prefixes) {
    const marker = encodeUtf16Be(prefix)
    const markerIndex = buffer.indexOf(marker)
    if (markerIndex < 0) continue

    const chunk = buffer.subarray(markerIndex, Math.min(buffer.length, markerIndex + 200_000))
    candidates.push(decodeUtf16Be(chunk))
  }

  return candidates
}

export function decodeCvBuilderTextFromPdfBuffer(buffer: Buffer) {
  const rawPdfText = buffer.toString('latin1')
  return decodeCvBuilderTextFromPdfMetadata([
    rawPdfText,
    buffer.toString('utf8'),
    ...collectPdfHexStrings(rawPdfText),
    ...collectPdfUtf16BeCandidates(buffer),
  ])
}
