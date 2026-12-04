import { unlink } from 'fs/promises'
import path from 'path'
import {
    IMAGE_DIR,
    getImageName,
} from './imagePaths'

async function deleteImage(
    imagePath: string
): Promise<void> {
    try {
        const fileName = getImageName(imagePath)

        await unlink(
            path.join(IMAGE_DIR, fileName)
        )
    } catch (error) {
        console.error(
            'Не удалось удалить изображение',
            error
        )
    }
}

export default deleteImage