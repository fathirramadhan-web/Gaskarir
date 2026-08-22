import mammoth from 'mammoth'
import { extractResumeContent } from '@/services/ai.service'
import {
  decodeCvBuilderTextFromPdfBuffer,
  decodeCvBuilderTextFromPdfMetadata,
} from '@/lib/cv-builder-pdf-metadata'

// pdfjs-dist legacy build expects browser globals in Node (Vercel serverless
// has no DOM) — polyfill the minimum so module evaluation doesn't throw.
if (typeof (globalThis as Record<string, unknown>).DOMMatrix === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as Record<string, unknown>).DOMMatrix = class DOMMatrixStub {
    a = 1; b = 0; c = 0; d = 1; e = 0; f = 0
    constructor(_init?: unknown) {}
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static fromMatrix() { return new (globalThis as any).DOMMatrix() }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    multiply() { return new (globalThis as any).DOMMatrix() }
    scale() { return new (globalThis as any).DOMMatrix() }
    translate() { return new (globalThis as any).DOMMatrix() }
    rotate() { return new (globalThis as any).DOMMatrix() }
  }
}
if (typeof (globalThis as Record<string, unknown>).Path2D === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as Record<string, unknown>).Path2D = class Path2DStub {}
}

const MIN_TEXT_LENGTH = 10
const PDF_OCR_PAGE_LIMIT = 2

export const PDF_TEXT_EXTRACTION_ERROR =
  'PDF-nya kebaca kosong nih. Coba upload PDF yang teksnya bisa di-copy, atau pakai foto CV yang lebih jelas ya.'

type InlineImage = {
  inlineData: {
    data: string
    mimeType: string
  }
}

function hasEnoughText(text: string) {
  return text.trim().length >= MIN_TEXT_LENGTH
}

function getFileExtension(fileName: string) {
  return fileName.split('.').pop()?.toLowerCase() || ''
}

function getFileKind(file: File) {
  const extension = getFileExtension(file.name)

  if (file.type.startsWith('image/') || ['png', 'jpg', 'jpeg'].includes(extension)) {
    return 'image'
  }

  if (file.type === 'application/pdf' || extension === 'pdf') {
    return 'pdf'
  }

  return 'document'
}

// Lazy-load pdf-parse at runtime (not module scope) so Next.js build-time
// "collecting page data" never evaluates pdfjs-dist — its legacy build throws
// `DOMMatrix is not defined` in Node without browser polyfills.
async function loadPDFParse() {
  const { PDFParse } = await import('pdf-parse')
  return PDFParse
}

async function extractPdfText(buffer: Buffer) {
  const PDFParse = await loadPDFParse()
  const parser = new PDFParse({ data: buffer })

  try {
    const result = await parser.getText()
    return result.text || ''
  } finally {
    await parser.destroy()
  }
}

async function extractPdfBuilderMetadataText(buffer: Buffer) {
  const PDFParse = await loadPDFParse()
  const parser = new PDFParse({ data: buffer })

  try {
    const result = await parser.getInfo()
    const info = (result.info ?? {}) as Record<string, unknown>
    const metadata = result.metadata as {
      get?: (name: string) => unknown
      getAll?: () => Record<string, unknown>
    } | undefined
    const candidates = [
      info.Subject,
      info.subject,
      info.Keywords,
      info.keywords,
      info.Title,
      info.title,
      metadata?.get?.('dc:description'),
      metadata?.get?.('dc:subject'),
      metadata?.get?.('pdf:Keywords'),
      metadata?.get?.('xmp:Description'),
      metadata?.getAll?.(),
      info,
    ]

    for (const candidate of candidates) {
      const text = decodeCvBuilderTextFromPdfMetadata(candidate)
      if (hasEnoughText(text)) {
        return text
      }
    }
  } finally {
    await parser.destroy()
  }

  return ''
}

async function renderPdfPreviewImages(buffer: Buffer): Promise<InlineImage[]> {
  const PDFParse = await loadPDFParse()
  const parser = new PDFParse({ data: buffer })

  try {
    const result = await parser.getScreenshot({
      first: PDF_OCR_PAGE_LIMIT,
      desiredWidth: 1200,
      imageBuffer: true,
      imageDataUrl: false,
    })

    return result.pages
      .filter((page) => page.data?.length)
      .map((page) => ({
        inlineData: {
          data: Buffer.from(page.data).toString('base64'),
          mimeType: 'image/png',
        },
      }))
  } finally {
    await parser.destroy()
  }
}

async function extractTextFromImage(image: InlineImage) {
  const extraction = await extractResumeContent('', image)
  return extraction.extractedText || extraction.summary || ''
}

async function extractPdfWithOcrFallback(buffer: Buffer) {
  const rawBuilderText = decodeCvBuilderTextFromPdfBuffer(buffer)
  if (hasEnoughText(rawBuilderText)) {
    return rawBuilderText
  }

  try {
    const text = await extractPdfBuilderMetadataText(buffer)
    if (hasEnoughText(text)) {
      return text
    }
  } catch {
    // Continue to regular PDF text extraction.
  }

  try {
    const text = await extractPdfText(buffer)
    if (hasEnoughText(text)) {
      return text
    }
  } catch {
    // Continue to the OCR fallback below for scanned or image-only PDFs.
  }

  try {
    const images = await renderPdfPreviewImages(buffer)
    const pageTexts: string[] = []

    for (const image of images) {
      try {
        const pageText = await extractTextFromImage(image)
        if (hasEnoughText(pageText)) {
          pageTexts.push(pageText.trim())
        }
      } catch {
        // Keep trying later pages if one rendered page cannot be read by AI.
      }
    }

    const text = pageTexts.join('\n\n')
    if (hasEnoughText(text)) {
      return text
    }
  } catch {
    // Fall through to the shared user-facing error.
  }

  throw new Error(PDF_TEXT_EXTRACTION_ERROR)
}

async function extractWordText(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer })
  return result.value || ''
}

export async function extractResumeTextFromFile(file: File) {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const fileKind = getFileKind(file)

  if (fileKind === 'image') {
    const text = await extractTextFromImage({
      inlineData: {
        data: buffer.toString('base64'),
        mimeType: file.type || 'image/jpeg',
      },
    })

    if (hasEnoughText(text)) {
      return text
    }

    throw new Error('Fotonya agak blur/kurang kebaca nih. Coba upload foto CV yang lebih jelas ya.')
  }

  if (fileKind === 'pdf') {
    return extractPdfWithOcrFallback(buffer)
  }

  try {
    return await extractWordText(buffer)
  } catch {
    return await file.text()
  }
}
