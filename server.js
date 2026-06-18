const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://lecture-ai-iota.vercel.app'
  ]
}))
app.use(express.json({ limit: '50mb' }))

app.use('/api/generate-notes',      require('./routes/generateNotes'))
app.use('/api/generate-quiz',       require('./routes/generateQuiz'))
app.use('/api/generate-flashcards', require('./routes/generateFlashcards'))
app.use('/api/analyze-screen',      require('./routes/analyzeScreen'))

app.get('/', (req, res) => {
  res.json({ status: 'LectureAI backend running ✅' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})