import { Joi, celebrate } from 'celebrate'
import { StatusType } from '../models/order'

const page = Joi.number().integer().min(1).max(100000)

const limit = (max: number) =>
    Joi.number()
        .integer()
        .min(1)
        .custom((value: number) => Math.min(value, max))

const search = Joi.string().max(100).allow('')

const date = Joi.string().isoDate().allow('')

const amount = Joi.number().min(0).empty('')

const count = Joi.number().integer().min(0).empty('')

const sortOrder = Joi.string().valid('asc', 'desc')

export const validateOrdersQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(10),
        sortField: Joi.string().valid(
            'createdAt',
            'orderNumber',
            'status',
            'totalAmount'
        ),
        sortOrder,
        status: Joi.string()
            .valid(...Object.values(StatusType))
            .allow(''),
        totalAmountFrom: amount,
        totalAmountTo: amount,
        orderDateFrom: date,
        orderDateTo: date,
        search,
    }).unknown(false),
})

export const validateCurrentUserOrdersQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(10),
        search,
    }).unknown(false),
})

export const validateCustomersQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(10),
        sortField: Joi.string().valid(
            'createdAt',
            'name',
            'email',
            'lastOrderDate',
            'totalAmount',
            'orderCount'
        ),
        sortOrder,
        registrationDateFrom: date,
        registrationDateTo: date,
        lastOrderDateFrom: date,
        lastOrderDateTo: date,
        totalAmountFrom: amount,
        totalAmountTo: amount,
        orderCountFrom: count,
        orderCountTo: count,
        search,
    }).unknown(false),
})

export const validateProductsQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(100),
    }).unknown(false),
})

export const validateId = celebrate({
    params: Joi.object({
        id: Joi.string()
            .hex()
            .length(24)
            .required(),
    }),
})

export const validateOrderNumber = celebrate({
    params: Joi.object({
        orderNumber: Joi.number()
            .integer()
            .positive()
            .required(),
    }),
})

export const validateOrderUpdateBody = celebrate({
    body: Joi.object({
        status: Joi.string()
            .valid(...Object.values(StatusType))
            .required(),
    }).unknown(false),
})