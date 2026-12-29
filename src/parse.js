// @ts-check

/** @typedef {import('./index.js').UnfurlResult} UnfurlResult */

import { Parser } from 'htmlparser2'
import { resolveURL } from './helpers.js'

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

    /** @type {string | undefined} */
    let icon
    /** @type {string | undefined} */
    let appleTouchIcon

    /** @type {string | undefined} */
    let author

    /** @type {string | undefined} */
    let canonicalUrl

    /** @type {string | undefined} */
    let themeColor

    const parser = new Parser({
        onopentag(name, attributes) {
            if (name === 'title' && !titleCaptured) {
                inTitle = true
            }

            if (name === 'meta' && attributes.name) {
                const metaName = attributes.name?.toLowerCase()
                const content = attributes.content?.trim()
                if (!content) { return }
                if (!description && metaName === 'description') { description = content }
                if (!author && metaName === 'author') { author = content }
                if (!themeColor && metaName === 'theme-color') { themeColor = content }
            }

            if (name === 'link' && attributes.rel) {
                const rels = attributes.rel.toLowerCase().split(/\s+/)
                if (!icon && rels.includes('icon')) {
                    icon = resolveURL(attributes.href, url)
                } else if (!appleTouchIcon && (rels.includes('apple-touch-icon') || rels.includes('apple-touch-icon-precomposed'))) {
                    appleTouchIcon = resolveURL(attributes.href, url)
                }

                if (!canonicalUrl && rels.includes('canonical')) {
                    canonicalUrl = resolveURL(attributes.href, url)
                }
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
    const favicon = icon ?? appleTouchIcon

    return {
        url,
        title,
        description,
        favicon,
        icon,
        appleTouchIcon,
        author,
        canonicalUrl,
        themeColor
    }
}
