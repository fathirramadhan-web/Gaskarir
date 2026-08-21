import { describe, expect, it } from 'vitest'
import {
  decodeCvBuilderTextFromPdfBuffer,
  decodeCvBuilderTextFromPdfMetadata,
  encodeCvBuilderTextForPdfMetadata,
} from '../cv-builder-pdf-metadata'

function encodeUtf16Be(value: string) {
  const buffer = Buffer.alloc(value.length * 2)
  for (let index = 0; index < value.length; index++) {
    buffer.writeUInt16BE(value.charCodeAt(index), index * 2)
  }
  return buffer
}

describe('CV builder PDF metadata', () => {
  it('encodes metadata with a LaTeX-safe marker and decodes it back', () => {
    const text = [
      'Name: Budi Santoso',
      'Summary',
      'Frontend developer with React, Next.js, and TypeScript experience.',
    ].join('\n')

    const encoded = encodeCvBuilderTextForPdfMetadata(text)

    expect(encoded).toContain('GASKARIRCVTEXTZ64:')
    expect(encoded).not.toContain('GASKARIR_CV_TEXT_B64:')
    expect(decodeCvBuilderTextFromPdfMetadata(encoded)).toBe(text)
  })

  it('finds encoded CV text inside nested PDF metadata objects', () => {
    const text = 'Name: Siti Aminah\nSkills\nReact, Supabase, SQL'
    const encoded = encodeCvBuilderTextForPdfMetadata(text)

    expect(decodeCvBuilderTextFromPdfMetadata({
      info: {
        Subject: encoded,
      },
    })).toBe(text)
  })

  it('keeps support for the legacy uncompressed marker', () => {
    const text = 'Name: Legacy Candidate'
    const legacy = `GASKARIR_CV_TEXT_B64:${Buffer.from(text, 'utf8').toString('base64')}`

    expect(decodeCvBuilderTextFromPdfMetadata(legacy)).toBe(text)
  })

  it('reads encoded CV text directly from PDF literal bytes', () => {
    const text = 'Name: Raw PDF Candidate\nSkills\nReact, TypeScript'
    const encoded = encodeCvBuilderTextForPdfMetadata(text)
    const pdf = Buffer.from(`%PDF-1.7
1 0 obj
<< /Subject (${encoded}) /Creator (pdfTeX) >>
endobj
%%EOF`)

    expect(decodeCvBuilderTextFromPdfBuffer(pdf)).toBe(text)
  })

  it('reads encoded CV text from UTF-16BE PDF bytes', () => {
    const text = 'Name: UTF16 Candidate\nSummary\nReadable from builder PDF.'
    const encoded = encodeCvBuilderTextForPdfMetadata(text)
    const pdf = Buffer.concat([
      Buffer.from('%PDF-1.7\n1 0 obj\n<< /Subject ('),
      encodeUtf16Be(encoded),
      Buffer.from(') >>\nendobj\n%%EOF'),
    ])

    expect(decodeCvBuilderTextFromPdfBuffer(pdf)).toBe(text)
  })

  it('reads encoded CV text from PDF hex strings', () => {
    const text = 'Name: Hex Candidate\nExperience\nBuilt useful products.'
    const encoded = encodeCvBuilderTextForPdfMetadata(text)
    const hex = Buffer.concat([
      Buffer.from([0xfe, 0xff]),
      encodeUtf16Be(encoded),
    ]).toString('hex')
    const pdf = Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Keywords <${hex}> >>\nendobj\n%%EOF`)

    expect(decodeCvBuilderTextFromPdfBuffer(pdf)).toBe(text)
  })
})
