/** @typedef {import('./index.d.ts').FetchResult} FetchResult */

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

console.log(await fetchHTML('https://github.com'))
