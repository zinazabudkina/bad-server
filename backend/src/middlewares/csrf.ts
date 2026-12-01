import { randomBytes } from 'crypto'
import { Request, Response } from 'express'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import { csrfSync } from 'csrf-sync'
import { DB_ADDRESS } from '../config'

const csrfSession = session({
    name: '_csrf',
    secret:
        process.env.CSRF_SECRET ||
        randomBytes(32).toString('hex'),

    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: DB_ADDRESS,
        collectionName: 'csrf_sessions',
    }),

    cookie: {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.COOKIE_SECURE === 'true',
        path: '/',
        maxAge: 60 * 60 * 1000,
    },
})

const {
    generateToken,
    csrfSynchronisedProtection,
} = csrfSync()

const getCsrfToken = (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store')

    res.json({
        csrfToken: generateToken(req),
    })
}

export {
    csrfSession,
    getCsrfToken,
    csrfSynchronisedProtection,
}