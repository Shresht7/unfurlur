/** @import { FetchResult, UnfurlResult } from './index.d.ts' */

/**
 * Unfurl the given URL to get its metadata
 * @param {string | URL} url The URL to unfurl
 * @param {FetchOptions} [options] Fetch options
 * @returns {UnfurlResult}
 */
export async function unfurl(url, options) {
    const { html } = await fetchHTML(url, options)
    return parse(html, url)
}

/**
 * Parse html content for metadata
 * @param {string} html The html content
 * @param {URL} url The page URL
 * @returns {UnfurlResult}
 */
export function parse(html, url) {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1]
    return { url, title }
}

/**
 * Fetch the html contents of the page at the given url
 * @param {string | URL} url The url to get the html for
 * @param {FetchOptions} [options] Fetch options
 * @returns {Promise<FetchResult>} The html content of the page
 */
export async function fetchHTML(url, options) {
    url = new URL(url)
    const fetch = options?.fetch ?? globalThis.fetch
    const response = await fetch(url)

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`)
    }

    const html = await response.text()
    return { html, url: response.url || url }
}
