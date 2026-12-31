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
    const resolvedUrl = response.url ? new URL(response.url) : url
    return { html, url: resolvedUrl.href }
}

/**
 * Resolve a URL relative to a base URL
 * @param {string | undefined} href 
 * @param {string | URL} baseUrl 
 * @returns string | undefined
 */
export function resolveURL(href, baseUrl) {
    href = href?.trim()
    if (!href) { return undefined }
    try {
        return new URL(href, baseUrl).href
    } catch {
        return undefined
    }
}

/**
 * Parse a string as positive integer value
 * @param {string} value
 * @returns number | undefined
 */
export function parsePositiveInteger(value) {
    const parsed = Number.parseInt(value, 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}
