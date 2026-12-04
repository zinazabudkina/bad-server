import { mkdir, rename } from 'fs/promises'
import path from 'path'
import BadRequestError from '../errors/bad-request-error'
import {
    getImageName,
    IMAGE_DIR,
    TEMP_DIR,
} from './imagePaths'

async function movingFile(imagePath: string): Promise<void> {
    const fileName = getImageName(imagePath)

    const imagePathTemp = path.join(
        TEMP_DIR,
        fileName
    )

    const imagePathPermanent = path.join(
        IMAGE_DIR,
        fileName
    )

    await mkdir(IMAGE_DIR, { recursive: true })

    try {
        await rename(
            imagePathTemp,
            imagePathPermanent
        )
    } catch (error) {
        throw new BadRequestError(
            'Ошибка при сохранении изображения'
        )
    }
}

export default movingFile