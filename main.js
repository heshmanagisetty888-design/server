import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { conn } from './config/connectDB.js'
import router from './controller/controller.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 8002

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Connect to MongoDB
await conn()

// Routes
app.use('/api', router)

// Test endpoint
app.get('/test', (req, res) => {
    res.json({ message: "Resource Booking Backend with Vector Search is running!" })
})

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`)
    console.log(`📡 API URL: http://localhost:${PORT}`)
    console.log(`✅ MongoDB connected`)
    console.log(`🧠 Vector Search enabled with Transformers`)
})