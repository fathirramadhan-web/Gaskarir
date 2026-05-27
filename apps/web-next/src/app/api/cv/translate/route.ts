import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
  try {
    const { text, targetLang } = await req.json()
    if (!text) {
      return NextResponse.json({ translated: '' })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not set')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const prompt = `Translate the string values in the following JSON object into ${targetLang === 'en' ? 'professional English' : 'professional Indonesian'}. 
Do NOT translate the keys or the structure. Maintain the professional tone, formatting, and any bullet points. Only return the raw JSON object without markdown formatting, code blocks or conversational filler.
JSON to translate:
${text}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    let translatedText = response.text().trim()
    
    // Clean up markdown json blocks if Gemini returns them
    if (translatedText.startsWith('```json')) {
        translatedText = translatedText.replace(/^```json/, '').replace(/```$/, '').trim()
    } else if (translatedText.startsWith('```')) {
        translatedText = translatedText.replace(/^```/, '').replace(/```$/, '').trim()
    }

    return NextResponse.json({ translated: translatedText })
  } catch (error: any) {
    console.error('Translation error:', error)
    return NextResponse.json({ error: error.message || 'Translation failed' }, { status: 500 })
  }
}
