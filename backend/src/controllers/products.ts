import { NextFunction, Request, Response } from 'express'
import { constants } from 'http2'
import { Error as MongooseError } from 'mongoose'
import BadRequestError from '../errors/bad-request-error'
import ConflictError from '../errors/conflict-error'
import NotFoundError from '../errors/not-found-error'
import Product from '../models/product'
import movingFile from '../utils/movingFile'
import deleteImage from '../utils/deleteImage'

// GET /product
const getProducts = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { page = 1, limit = 5 } = req.query

        const options = {
            skip: (Number(page) - 1) * Number(limit),
            limit: Number(limit),
        }

        const products = await Product.find({}, null, options)
        const totalProducts = await Product.countDocuments({})
        const totalPages = Math.ceil(totalProducts / Number(limit))

        res.setHeader('Cache-Control', 'private, max-age=30')

        return res.send({
            items: products,
            pagination: {
                totalProducts,
                totalPages,
                currentPage: Number(page),
                pageSize: Number(limit),
            },
        })
    } catch (err) {
        return next(err)
    }
}

// POST /product
const createProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { description, category, price, title, image } = req.body

        // Переносим изображение из временной папки
        if (image) {
            await movingFile(image.fileName)
        }

        const product = await Product.create({
            description,
            image,
            category,
            price,
            title,
        })

        return res.status(constants.HTTP_STATUS_CREATED).send(product)
    } catch (error) {
        if (error instanceof MongooseError.ValidationError) {
            return next(new BadRequestError(error.message))
        }

        if (error instanceof Error && error.message.includes('E11000')) {
            return next(
                new ConflictError('Товар с таким заголовком уже существует')
            )
        }

        return next(error)
    }
}

// PATCH /product/:productId
const updateProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { productId } = req.params
        const { description, category, price, title, image } = req.body

        // Получаем товар до обновления
        const oldProduct = await Product.findById(productId).orFail(
            () => new NotFoundError('Нет товара по заданному id')
        )

        // Проверяем, было ли изменено изображение
        const isImageChanged =
            image && image.fileName !== oldProduct.image.fileName

        // Переносим новое изображение из временной папки
        if (isImageChanged) {
            await movingFile(image.fileName)
        }

        // Обновляем только разрешённые поля товара
        const product = await Product.findByIdAndUpdate(
            productId,
            {
                $set: {
                    description,
                    category,
                    price,
                    title,
                    image,
                },
            },
            {
                runValidators: true,
                new: true,
            }
        ).orFail(
            () => new NotFoundError('Нет товара по заданному id')
        )

        // Удаляем старое изображение после успешного обновления
        if (isImageChanged) {
            await deleteImage(oldProduct.image.fileName)
        }

        return res.send(product)
    } catch (error) {
        if (error instanceof MongooseError.ValidationError) {
            return next(new BadRequestError(error.message))
        }

        if (error instanceof MongooseError.CastError) {
            return next(new BadRequestError('Передан не валидный ID товара'))
        }

        if (error instanceof Error && error.message.includes('E11000')) {
            return next(
                new ConflictError('Товар с таким заголовком уже существует')
            )
        }

        return next(error)
    }
}

// DELETE /product/:productId
const deleteProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { productId } = req.params

        const product = await Product.findByIdAndDelete(productId).orFail(
            () => new NotFoundError('Нет товара по заданному id')
        )

        // Удаляем изображение после успешного удаления товара
        await deleteImage(product.image.fileName)

        return res.send(product)
    } catch (error) {
        if (error instanceof MongooseError.CastError) {
            return next(new BadRequestError('Передан не валидный ID товара'))
        }

        return next(error)
    }
}

export { createProduct, deleteProduct, getProducts, updateProduct }