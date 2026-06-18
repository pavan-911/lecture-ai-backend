const express = require('express')
const router = express.Router()
const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

router.post('/', async (req, res) => {
  const { transcript, subject, title, screenContent } = req.body
  if (!transcript) return res.status(400).json({ error: 'No transcript provided' })

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const screenSection = screenContent && screenContent.length > 0
      ? `\n\nSCREEN CONTENT CAPTURED DURING LECTURE:\n${screenContent.map((s, i) =>
          `[Screen ${i+1}]: ${s.extractedText || ''} ${s.keyPoints?.join(', ') || ''} ${s.diagrams?.join(', ') || ''}`
        ).join('\n')}`
      : ''

    const prompt = `You are an expert study notes generator.

Generate structured notes combining BOTH what the teacher said AND what was shown on screen.

Subject: "${subject}" Topic: "${title}"

TEACHER'S VOICE TRANSCRIPT:
${transcript}
${screenSection}

Return ONLY valid JSON:
{
  "strictNotes": [
    { "type": "definition", "text": "..." },
    { "type": "formula", "text": "..." },
    { "type": "flagged", "text": "..." },
    { "type": "screen", "text": "from teacher's screen: ..." }
  ],
  "conceptNotes": [
    { "heading": "What it is", "body": "..." },
    { "heading": "How it works", "body": "..." },
    { "heading": "Why it matters", "body": "..." },
    { "heading": "Examples", "body": "..." },
    { "heading": "Common mistakes", "body": "..." }
  ]
}

Rules:
- Combine voice + screen content intelligently
- type "screen" = content extracted from teacher's slides/board
- flagged = exam important points from both voice and screen
- Return only JSON`

    const result = await model.generateContent(prompt)
    const raw = result.response.text()
    const cleaned = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(cleaned))

  } catch (err) {
    console.error('Generate notes error:', err)
    res.status(500).json({ error: 'Note generation failed' })
  }
})

module.exports = router