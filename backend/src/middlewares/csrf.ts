import { randomBytes } from 'crypto'
import { Request, Response } from 'express'
import { doubleCsrf } from 'csrf-csrf'
import { REFRESH_TOKEN } from '../config'

const csrfSecret =
    process.env.CSRF_SECRET || randomBytes(32).toString('hex')

const secure = process.env.COOKIE_SECURE === 'true'

const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure,
    path: '/',
}

const sessionCookieName = secure
    ? '__Host-csrf-session'
    : 'csrf-session'

const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
    getSecret: () => csrfSecret,

    getSessionIdentifier: (req) => {
        const refreshToken = req.cookies[REFRESH_TOKEN.cookie.name]

        if (typeof refreshToken === 'string' && refreshToken) {
            return `auth:${refreshToken}`
        }

        return `anonymous:${req.cookies[sessionCookieName] ?? ''}`
    },

    cookieName: secure ? '__Host-csrf-token' : 'csrf-token',
    cookieOptions,
})

const getCsrfToken = (req: Request, res: Response) => {
    if (!req.cookies[sessionCookieName]) {
        const sessionId = randomBytes(32).toString('hex')

        res.cookie(sessionCookieName, sessionId, cookieOptions)
        req.cookies[sessionCookieName] = sessionId
    }

    const csrfToken = generateCsrfToken(req, res)

    res.setHeader('Cache-Control', 'no-store')
    res.json({ csrfToken })
}

export { getCsrfToken, doubleCsrfProtection }