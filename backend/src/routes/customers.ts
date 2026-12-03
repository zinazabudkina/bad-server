import { Router } from 'express'
import {
    deleteCustomer,
    getCustomerById,
    getCustomers,
    updateCustomer,
} from '../controllers/customers'
import auth, { roleGuardMiddleware } from '../middlewares/auth'
import { validateCustomersQuery, validateId } from '../middlewares/queryValidations'
import { Role } from '../models/user'
import { validateUserUpdateBody } from '../middlewares/validations'

const customerRouter = Router()

customerRouter.use(auth, roleGuardMiddleware(Role.Admin))

customerRouter.get('/', validateCustomersQuery, getCustomers)

customerRouter.get('/:id', validateId, getCustomerById)

customerRouter.patch('/:id', validateId, validateUserUpdateBody, updateCustomer)

customerRouter.delete('/:id', validateId, deleteCustomer)

export default customerRouter
