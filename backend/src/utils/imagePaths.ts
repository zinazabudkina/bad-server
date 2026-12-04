import path from 'path'
import BadRequestError from '../errors/bad-request-error'

const imageFolder = process.env.UPLOAD_PATH || 'images'
const tempFolder = process.env.UPLOAD_PATH_TEMP || 'temp'

const folderPattern = /^[a-zA-Z0-9_-]+$/

if (
    !folderPattern.test(imageFolder) ||
    !folderPattern.test(tempFolder) ||
    imageFolder === tempFolder
) {
    throw new Error('Некорректные директории изображений')
}

export const IMAGE_DIR = path.join(
    __dirname,
    '../public',
    imageFolder
)

export const TEMP_DIR = path.join(
    __dirname,
    '../public',
    tempFolder
)

export const IMAGE_URL_PREFIX = `/${imageFolder}/`

export function getImageName(imagePath: string): string {
    if (!imagePath.startsWith(IMAGE_URL_PREFIX)) {
        throw new BadRequestError('Некорректный путь изображения')
    }

    const fileName = imagePath.slice(IMAGE_URL_PREFIX.length)

    if (
        fileName.trim() !== fileName ||
        !/^[a-zA-Z0-9_-]{1,100}\.(png|jpe?g|gif)$/i.test(fileName)
    ) {
        throw new BadRequestError('Недопустимое имя изображения')
    }

    return fileName
}