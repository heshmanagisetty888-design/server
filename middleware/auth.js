import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const secret = process.env.SECRET_KEY

export const validateToken = (token) => {
    try {
        const payload = jwt.verify(token, secret)
        return { valid: true, payload }
    } catch (error) {
        return { valid: false, error: error.message }
    }
}