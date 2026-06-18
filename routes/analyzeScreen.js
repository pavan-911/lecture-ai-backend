const express = require('express')
const router = express.Router()
const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

router.post('/', async (req, res) => {
  const { imageBase64, context } = req.body

  if (!imageBase64) return res.status(400).json({ error: 'No image provided' })

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64
        }
      },
      {
        text: `You are analyzing a teacher's shared screen during a lecture.
        
Extract ALL useful study content from this screen image including:
- Text written on slides or board
- Diagrams, flowcharts, tables (describe them)
- Formulas or equations
- Key points or bullet points
- Any highlighted or emphasized content

Context so far: ${context || 'Beginning of lecture'}

Return JSON only:
{
  "hasContent": true/false,
  "extractedText": "all text visible on screen",
  "diagrams": ["description of diagram 1", "description of diagram 2"],
  "keyPoints": ["point 1", "point 2"],
  "isNewContent": true/false
}`
      }
    ])

    const raw = result.response.text()
    const cleaned = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(cleaned))

  } catch (err) {
    console.error('Screen analysis error:', err)
    res.status(500).json({ error: 'Screen analysis failed' })
  }
})

module.exports = router