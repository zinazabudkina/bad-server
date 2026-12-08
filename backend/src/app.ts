import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import 'dotenv/config'
import express, { json, urlencoded } from 'express'
import mongoose from 'mongoose'
import { DB_ADDRESS } from './config'
import errorHandler from './middlewares/error-handler'
import routes from './routes'
import {
    csrfSession,
    getCsrfToken,
    csrfSynchronisedProtection,
} from './middlewares/csrf'
import {
    IMAGE_DIR,
    IMAGE_URL_PREFIX,
} from './utils/imagePaths'
import { apiLimiter } from './middlewares/rateLimiter'

const { PORT = 3000 } = process.env
const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)

app.use(cookieParser())

app.use(
    cors({
        origin: process.env.ORIGIN_ALLOW || 'http://localhost',
        credentials: true,
    })
)

app.use(apiLimiter)

app.use(csrfSession)

app.get('/auth/csrf-token', getCsrfToken)

app.use(csrfSynchronisedProtection)
// app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }));
// app.use(express.static(path.join(__dirname, 'public')));

app.use(
    IMAGE_URL_PREFIX,
    express.static(IMAGE_DIR, {
        dotfiles: 'deny',
        index: false,
        redirect: false,
        maxAge: '1h',
        setHeaders: (res) => {
            res.setHeader(
                'X-Content-Type-Options',
                'nosniff'
            )
        },
    })
)

app.use(
    urlencoded({
        extended: false,
        limit: '100kb',
        parameterLimit: 100,
    })
)

app.use(json({ limit: '100kb' }))

app.use(routes)
app.use(errors())
app.use(errorHandler)

// eslint-disable-next-line no-console

const bootstrap = async () => {
    try {
        await mongoose.connect(DB_ADDRESS)
        await app.listen(PORT, () => console.log('ok'))
    } catch (error) {
        console.error(error)
    }
}

bootstrap()
