const express = require('express')
const router = express.Router()
const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

router.post('/', async (req, res) => {
  const { notes, subject, title } = req.body

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const prompt = `Generate 5 MCQ quiz questions based on these notes for ${subject} - ${title}.

Notes: ${JSON.stringify(notes)}

Return ONLY valid JSON:
{
  "questions": [
    {
      "q": "question text",
      "options": ["A", "B", "C", "D"],
      "answer": 0
    }
  ]
}

answer is the index (0-3) of the correct option. Return only JSON.`

    const result = await model.generateContent(prompt)
    const raw = result.response.text()
    const cleaned = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(cleaned))

  } catch (err) {
    console.error('Quiz error:', err)
    res.status(500).json({ error: 'Quiz generation failed' })
  }
})

module.exports = router