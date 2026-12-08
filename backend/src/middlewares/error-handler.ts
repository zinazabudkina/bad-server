import { ErrorRequestHandler } from 'express'
import { MulterError } from 'multer'

const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    if (err instanceof MulterError) {
        const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400

        return res.status(statusCode).send({
            message:
                err.code === 'LIMIT_FILE_SIZE'
                    ? 'Превышен максимальный размер файла'
                    : 'Некорректная загрузка файла',
        })
    }

    const statusCode = err.statusCode || err.status || 500

    const message =
        statusCode >= 500 ? 'На сервере произошла ошибка' : err.message

    console.error({
        statusCode,
        name: err.name,
    })

    res.status(statusCode).send({ message })
}

export default errorHandler
