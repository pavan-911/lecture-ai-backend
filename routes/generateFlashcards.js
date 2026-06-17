const express = require('express')
const router = express.Router()
const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

router.post('/', async (req, res) => {
  const { notes, subject } = req.body

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const prompt = `Generate 8 flashcards from these ${subject} notes.

Notes: ${JSON.stringify(notes)}

Return ONLY valid JSON:
{
  "flashcards": [
    { "front": "question", "back": "answer" }
  ]
}

Return only JSON.`

    const result = await model.generateContent(prompt)
    const raw = result.response.text()
    const cleaned = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(cleaned))

  } catch (err) {
    console.error('Flashcards error:', err)
    res.status(500).json({ error: 'Flashcard generation failed' })
  }
})

module.exports = router