import DOMPurify from 'dompurify'

const sanitizeComment = (comment: string): string =>
    DOMPurify.sanitize(comment, {
        ALLOWED_TAGS: ['p', 'br', 'div', 'b', 'strong', 'i', 'em', 'u', 'a'],
        ALLOWED_ATTR: ['href'],
        ALLOW_DATA_ATTR: false,
        ALLOW_ARIA_ATTR: false,
    })

export default sanitizeComment