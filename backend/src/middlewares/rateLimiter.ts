import { rateLimit } from 'express-rate-limit'

export const apiLimiter = rateLimit({
    windowMs: 10 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        message: 'Слишком много запросов. Попробуйте позже',
    },
})

export const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: 'Слишком много попыток входа. Попробуйте позже',
    },
})