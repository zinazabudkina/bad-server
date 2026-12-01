import BadRequestError from '../errors/bad-request-error'
import escapeRegExp from './escapeRegExp'

const MAX_SEARCH_LENGTH = 100

export default function createSearchRegex(search: unknown): RegExp {
    if (typeof search !== 'string') {
        throw new BadRequestError(
            'Поисковый запрос должен быть строкой'
        )
    }

    if (search.length > MAX_SEARCH_LENGTH) {
        throw new BadRequestError(
            'Слишком длинный поисковый запрос'
        )
    }

    return new RegExp(escapeRegExp(search), 'i')
}