import { randomUUID } from 'crypto'
import { Request, Express } from 'express'
import multer, { FileFilterCallback } from 'multer'
import { mkdirSync } from 'fs'
import { TEMP_DIR } from '../utils/imagePaths'
import BadRequestError from '../errors/bad-request-error'

export const MIN_FILE_SIZE = 2 * 1024
export const MAX_FILE_SIZE = 5 * 1024 * 1024

type DestinationCallback = (
    error: Error | null,
    destination: string
) => void

type FileNameCallback = (
    error: Error | null,
    filename: string
) => void

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        mkdirSync(TEMP_DIR, { recursive: true })

        cb(null, TEMP_DIR)
    },

    filename: (
        _req: Request,
        _file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        cb(null, randomUUID())
    },
})

const types = [
    'image/png',
    'image/jpg',
    'image/jpeg',
    'image/gif',
]

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    if (
        !types.includes(file.mimetype) ||
        file.originalname.length > 255
    ) {
        return cb(
            new BadRequestError('Недопустимый файл')
        )
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
        fields: 0,
        parts: 2,
    },
})