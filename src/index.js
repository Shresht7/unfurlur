// @ts-check

/** @typedef {import('./index.js').FetchResult} FetchResult */
/** @typedef {import('./index.js').UnfurlResult} UnfurlResult */
/** @typedef {import('./index.js').FetchOptions} FetchOptions */

import { parse } from './parse.js'
import { fetchHTML } from './helpers.js'

/**
 * Unfurl the given URL to get its metadata
 * @param {string | URL} url The URL to unfurl
 * @param {FetchOptions} [options] Fetch options
 * @returns {Promise<UnfurlResult>}
 */
export async function unfurl(url, options) {
    const { html, url: resolvedUrl } = await fetchHTML(url, options)
    return parse(html, resolvedUrl)
}
