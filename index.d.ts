/** Result of unfurling a URL */
export interface UnfurlResult {
    url: URL, // ? Maybe a string is better than returning the full URL object?
    /** Title of the webpage */
    title?: string
}

/** Result of fetchHTML */
export interface FetchResult {
    /** HTML content of the page */
    html: string
    /** URL of the page */
    url: URL
}

/** Options for fetchHTML */
export interface FetchOptions {
    fetch?: typeof globalThis.fetch
}
