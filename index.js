/** @import { FetchResult, UnfurlResult } from './index.d.ts' */

/**
 * Fetch the html contents of the page at the given url
 * @param {string | URL} url The url to get the html for
 * @returns {Promise<FetchResult>} The html content of the page
 */
export async function fetchHTML(url) {
    url = new URL(url)
    const response = await fetch(url)

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`)
    }

    const html = await response.text()
    return { html, url }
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
 * Unfurl the given URL to get its metadata
 * @param {string | URL} url The URL to unfurl
 * @returns {UnfurlResult}
 */
export async function unfurl(url) {
    const { html } = await fetchHTML(url)
    return parse(html, url)
}
