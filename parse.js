// @ts-check

/** @typedef {import('./index.js').UnfurlResult} UnfurlResult */

import { Parser } from 'htmlparser2'

/**
 * Parse html content for metadata
 * @param {string} html The html content
 * @param {string | URL} url The page URL
 * @returns {UnfurlResult}
 */
export function parse(html, url) {
    url = new URL(url)

    let inTitle = false
    let titleBuffer = ""
    let titleCaptured = false

    let description = ""

    const parser = new Parser({
        onopentag(name, attributes) {
            if (name === 'title' && !titleCaptured) {
                inTitle = true
            }

            if (name === 'meta' && !description && attributes.name?.toLowerCase() === 'description') {
                const content = attributes.content?.trim()
                if (content) { description = content }
            }
        },
        ontext(text) {
            if (inTitle) {
                titleBuffer += text
            }
        },
        onclosetag(name) {
            if (name === 'title' && inTitle) {
                inTitle = false
                titleCaptured = true
            }
        }
    })

    parser.write(html)
    parser.end()

    const title = titleBuffer.trim()

    return { url, title, description }
}

/**
 * Resolve a URL relative to a base URL
 * @param {string | undefined} href 
 * @param {string} baseUrl 
 * @returns string | null
 */
function resolveURL(href, baseUrl) {
    href = href?.trim()
    if (!href) { return null }
    try {
        return new URL(href, baseUrl).href
    } catch {
        return null
    }
}
