const express = require('express')
const router = express.Router()
const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

router.post('/', async (req, res) => {
  const { transcript, subject, title } = req.body
  if (!transcript) return res.status(400).json({ error: 'No transcript provided' })

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const prompt = `You are an expert study notes generator.

Given this lecture transcript for subject "${subject}" topic "${title}", generate structured notes in JSON format.

Transcript:
${transcript}

Return ONLY valid JSON in this exact format:
{
  "strictNotes": [
    { "type": "definition", "text": "..." },
    { "type": "formula", "text": "..." },
    { "type": "flagged", "text": "..." }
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
- strictNotes type must be one of: definition, formula, flagged
- flagged = anything teacher emphasized as important or exam-worthy
- conceptNotes must have all 5 headings
- Return only JSON, no extra text`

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