import sanitizeHtml from 'sanitize-html'

const sanitizeComment = (comment: string): string =>
    sanitizeHtml(comment, {
        allowedTags: ['p', 'br', 'div', 'b', 'strong', 'i', 'em', 'u', 'a'],
        allowedAttributes: {
            a: ['href'],
        },
        allowedSchemes: ['http', 'https'],
        allowProtocolRelative: false,
    })

export default sanitizeComment