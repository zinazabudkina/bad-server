import { NextFunction, Request, Response } from 'express'
import { constants } from 'http2'
import { rm } from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import BadRequestError from '../errors/bad-request-error'
import {
    MIN_FILE_SIZE,
    MAX_FILE_SIZE,
} from '../middlewares/file'
import {
    TEMP_DIR,
    IMAGE_URL_PREFIX,
} from '../utils/imagePaths'

const MAX_IMAGE_PIXELS = 16_000_000

export const uploadFile = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { file } = req

    if (!file) {
        return next(
            new BadRequestError('Файл не загружен')
        )
    }

    let outputPath: string | undefined

    try {
        if (file.size <= MIN_FILE_SIZE) {
            throw new BadRequestError(
                'Размер файла должен быть больше 2 КБ'
            )
        }

        const image = sharp(file.path, {
            limitInputPixels: MAX_IMAGE_PIXELS,
            failOn: 'warning',
        })

        const metadata = await image.metadata()

        const { format, width, height, pages } = metadata

        if (
            !width ||
            !height ||
            width * height > MAX_IMAGE_PIXELS ||
            (pages ?? 1) > 1
        ) {
            throw new BadRequestError(
                'Недопустимые параметры изображения'
            )
        }

        if (
            format !== 'png' &&
            format !== 'jpeg' &&
            format !== 'gif'
        ) {
            throw new BadRequestError(
                'Недопустимый формат изображения'
            )
        }

        const extension =
            format === 'jpeg' ? 'jpg' : format

        const fileName = `${file.filename}.${extension}`

        outputPath = path.join(TEMP_DIR, fileName)

        const result = await image
            .toFormat(format)
            .toFile(outputPath)

        if (result.size > MAX_FILE_SIZE) {
            throw new BadRequestError(
                'Слишком большой размер изображения'
            )
        }

        return res
            .status(constants.HTTP_STATUS_CREATED)
            .send({
                fileName: `${IMAGE_URL_PREFIX}${fileName}`,
                originalName: file.originalname,
            })
    } catch (error) {
        if (outputPath) {
            await rm(outputPath, {
                force: true,
            }).catch(console.error)
        }

        if (error instanceof BadRequestError) {
            return next(error)
        }

        return next(
            new BadRequestError(
                'Не удалось обработать изображение'
            )
        )
    } finally {
        await rm(file.path, {
            force: true,
        }).catch(console.error)
    }
}

export default {}