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
 * Unfurl the given URL to get its metadata
 * @param {string | URL} url The URL to unfurl
 * @returns {UnfurlResult}
 */
export async function unfurl(url) {
    const { html } = await fetchHTML(url)
    const title = html.match(/<title>(.*?)<\/title>/)?.[1]
    return { url, title }
}
