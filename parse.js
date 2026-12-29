/** @import { UnfurlResult } from './index.d.ts' */

import { Parser } from 'htmlparser2'

/**
 * Parse html content for metadata
 * @param {string} html The html content
 * @param {URL} url The page URL
 * @returns {UnfurlResult}
 */
export function parse(html, url) {
    let inTitle = false
    let titleBuffer = ""
    let titleCaptured = false

    const parser = new Parser({
        onopentag(name) {
            if (name === 'title' && !titleCaptured) {
                inTitle = true
            }
        },
        ontext(text) {
            if (inTitle) {
                titleBuffer += text
            }
        },
        onclosetag(name) {
            if (name === 'title') {
                inTitle = false
                titleCaptured = true
            }
        }
    })

    parser.write(html)
    parser.end()

    const title = titleBuffer.trim()

    return { url, title }
}
