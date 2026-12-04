import { Joi, celebrate } from 'celebrate'
import { StatusType } from '../types/order'
import { getImageName } from '../utils/imagePaths'

export const MAX_PHONE_LENGTH = 32

export const phoneRegExp =
    /^\+?(?=[0-9 ()-]{0,30}\d)[0-9 ()-]{1,31}$/

export enum PaymentType {
    Card = 'card',
    Online = 'online',
}

// Ограничения размера входных данных

const MAX_EMAIL_LENGTH = 254
const MAX_PASSWORD_LENGTH = 128
const MAX_ADDRESS_LENGTH = 500
const MAX_COMMENT_LENGTH = 5000
const MAX_DESCRIPTION_LENGTH = 5000
const MAX_CATEGORY_LENGTH = 100
const MAX_ORDER_ITEMS = 100
const MAX_SEARCH_LENGTH = 100
const MAX_FILE_NAME_LENGTH = 150
const MAX_ORIGINAL_NAME_LENGTH = 255

// Общие схемы валидации

const objectId = Joi.string().hex().length(24)

const imageSchema = Joi.object({
    fileName: Joi.string()
        .max(MAX_FILE_NAME_LENGTH)
        .required()
        .custom((value, helpers) => {
            try {
                getImageName(value)
                return value
            } catch {
                return helpers.error('any.invalid')
            }
        }),

    originalName: Joi.string()
        .max(MAX_ORIGINAL_NAME_LENGTH)
        .required(),
}).unknown(false)

// Валидация создания заказа

export const validateOrderBody = celebrate({
    body: Joi.object({
        items: Joi.array()
            .items(objectId.required())
            .min(1)
            .max(MAX_ORDER_ITEMS)
            .required()
            .messages({
                'array.min': 'Не указаны товары',
                'array.max': 'Слишком много товаров в заказе',
            }),

        payment: Joi.string()
            .valid(...Object.values(PaymentType))
            .required()
            .messages({
                'any.only':
                    'Допустимые способы оплаты: card, online',
                'string.empty': 'Не указан способ оплаты',
            }),

        email: Joi.string()
            .email()
            .max(MAX_EMAIL_LENGTH)
            .required()
            .messages({
                'string.empty': 'Не указан email',
            }),

        phone: Joi.string()
            .required()
            .max(MAX_PHONE_LENGTH)
            .pattern(phoneRegExp)
            .messages({
                'string.empty': 'Не указан телефон',
                'string.max': 'Слишком длинный номер телефона',
                'string.pattern.base': 'Некорректный номер телефона',
            }),

        address: Joi.string()
            .max(MAX_ADDRESS_LENGTH)
            .required()
            .messages({
                'string.empty': 'Не указан адрес',
            }),

        total: Joi.number()
            .min(0)
            .required()
            .messages({
                'any.required': 'Не указана сумма заказа',
            }),

        comment: Joi.string()
            .max(MAX_COMMENT_LENGTH)
            .optional()
            .allow(''),
    }).unknown(false),
})

// Валидация создания товара

export const validateProductBody = celebrate({
    body: Joi.object({
        title: Joi.string()
            .required()
            .min(2)
            .max(30)
            .messages({
                'string.min': 'Минимальная длина поля "title" - 2',
                'string.max': 'Максимальная длина поля "title" - 30',
                'string.empty': 'Поле "title" должно быть заполнено',
            }),

        image: imageSchema.required(),

        category: Joi.string()
            .max(MAX_CATEGORY_LENGTH)
            .required()
            .messages({
                'string.empty': 'Поле "category" должно быть заполнено',
            }),

        description: Joi.string()
            .max(MAX_DESCRIPTION_LENGTH)
            .required()
            .messages({
                'string.empty':
                    'Поле "description" должно быть заполнено',
            }),

        price: Joi.number().min(0).allow(null),
    }).unknown(false),
})

// Валидация обновления товара

export const validateProductUpdateBody = celebrate({
    body: Joi.object({
        title: Joi.string()
            .min(2)
            .max(30)
            .messages({
                'string.min': 'Минимальная длина поля "title" - 2',
                'string.max': 'Максимальная длина поля "title" - 30',
            }),

        image: imageSchema,

        category: Joi.string().max(MAX_CATEGORY_LENGTH),

        description: Joi.string().max(MAX_DESCRIPTION_LENGTH),

        price: Joi.number().min(0).allow(null),
    })
        .min(1)
        .unknown(false),
})

// Валидация идентификатора товара

export const validateObjId = celebrate({
    params: Joi.object({
        productId: objectId.required(),
    }),
})

// Валидация регистрации пользователя

export const validateUserBody = celebrate({
    body: Joi.object({
        name: Joi.string()
            .min(2)
            .max(30)
            .messages({
                'string.min': 'Минимальная длина поля "name" - 2',
                'string.max': 'Максимальная длина поля "name" - 30',
            }),

        password: Joi.string()
            .min(6)
            .max(MAX_PASSWORD_LENGTH)
            .required()
            .messages({
                'string.empty': 'Поле "password" должно быть заполнено',
            }),

        email: Joi.string()
            .required()
            .email()
            .max(MAX_EMAIL_LENGTH)
            .messages({
                'string.email':
                    'Поле "email" должно быть валидным email-адресом',
                'string.empty': 'Поле "email" должно быть заполнено',
            }),
    }).unknown(false),
})

// Валидация авторизации

export const validateAuthentication = celebrate({
    body: Joi.object({
        email: Joi.string()
            .required()
            .email()
            .max(MAX_EMAIL_LENGTH)
            .messages({
                'string.email':
                    'Поле "email" должно быть валидным email-адресом',
                'any.required': 'Поле "email" должно быть заполнено',
            }),

        password: Joi.string()
            .max(MAX_PASSWORD_LENGTH)
            .required()
            .messages({
                'string.empty': 'Поле "password" должно быть заполнено',
            }),
    }).unknown(false),
})

// Валидация обновления пользователя

export const validateUserUpdateBody = celebrate({
    body: Joi.object({
        name: Joi.string().min(2).max(30),

        email: Joi.string()
            .email()
            .max(MAX_EMAIL_LENGTH),

        phone: Joi.string()
            .max(MAX_PHONE_LENGTH)
            .pattern(phoneRegExp)
            .allow(''),
    })
        .min(1)
        .unknown(false),
})

// Общие схемы параметров запросов

const page = Joi.number().integer().min(1).max(100000)

const limit = (max: number) =>
    Joi.number()
        .integer()
        .min(1)
        .custom((value: number) => Math.min(value, max))

const search = Joi.string().max(MAX_SEARCH_LENGTH).allow('')

const date = Joi.string().isoDate().allow('')

const amount = Joi.number().min(0).empty('')

const count = Joi.number().integer().min(0).empty('')

const sortOrder = Joi.string().valid('asc', 'desc')

// Валидация параметров получения всех заказов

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

// Валидация параметров получения заказов пользователя

export const validateCurrentUserOrdersQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(10),
        search,
    }).unknown(false),
})

// Валидация параметров получения покупателей

export const validateCustomersQuery = celebrate({
    query: Joi.object({
        page,

        limit: limit(10),

        sortField: Joi.string().valid(
            'createdAt',
            'name',
            'email',
            'lastOrder',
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

// Валидация параметров получения товаров

export const validateProductsQuery = celebrate({
    query: Joi.object({
        page,
        limit: limit(100),
    }).unknown(false),
})

// Валидация идентификатора пользователя или заказа

export const validateId = celebrate({
    params: Joi.object({
        id: objectId.required(),
    }),
})

// Валидация номера заказа

export const validateOrderNumber = celebrate({
    params: Joi.object({
        orderNumber: Joi.number()
            .integer()
            .positive()
            .required(),
    }),
})

// Валидация обновления статуса заказа

export const validateOrderUpdateBody = celebrate({
    body: Joi.object({
        status: Joi.string()
            .valid(...Object.values(StatusType))
            .required(),
    }).unknown(false),
})