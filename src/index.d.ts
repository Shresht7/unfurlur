/** Result of unfurling a URL */
export interface UnfurlResult {

    /** The requested URL */
    url: string,

    /** Title of the webpage */
    title?: string,

    /** Description of the page */
    description?: string,

    /** Icon of the page */
    icon?: string,

    /** Apple touch icon */
    appleTouchIcon?: string,

    /** Favicon of the page */
    favicon?: string,

    /** Author of the page */
    author?: string,

    /** Canonical URL of the page */
    canonicalUrl?: string,

    /** Theme color of the page */
    themeColor?: string,

    /** Open-Graph data */
    og?: OpenGraphData,

    /** Main Open-Graph image */
    image?: OpenGraphImage,
}

/** Result of fetchHTML */
export interface FetchResult {
    /** HTML content of the page */
    html: string
    /** URL of the page */
    url: string
}

/** Options for fetchHTML */
export interface FetchOptions {
    fetch?: typeof globalThis.fetch
}

/** Unfurl the given URL to get its metadata */
export function unfurl(url: string | URL, options?: FetchOptions): Promise<UnfurlResult>

/** Fetch the HTML contents of the page at the given URL */
export function fetchHTML(url: string | URL, options?: FetchOptions): Promise<FetchResult>

// ----------
// OPEN-GRAPH
// ----------

// Open Graph Protocol: https://ogp.me/

export interface OpenGraphData {

    /** Title of the open-graph object as it should appear */
    title?: string,

    /** A short description of the open-graph object */
    description?: string,

    /** The canonical url of the object that will be used as the permanent ID in the graph */
    url?: string,

    /** The name of the site of which this object is a part of */
    siteName?: string,

    /** The type of the object. e.g. "website", "article", "music.playlist", "video.movie" etc.  */
    type?: OpenGraphType,

    /** Image urls that represent this open-graph object. Is an array of {@link OpenGraphImage} */
    images?: OpenGraphImage[],

    /** A URL to an audio file to accompany this object */
    audio?: OpenGraphAudio,

    /** A URL to a video file to accompany this object */
    video?: OpenGraphVideo,

    /** The word that appears before this object's title in a sentence. */
    determiner?: 'a' | 'an' | 'the' | "" | "auto",

    /** The locale these tags are marked up in. Of the format language_TERRITORY. Defaults to `en_US` */
    locale?: string,

    /** An array of other locales this page is available in */
    localeAlternate?: string[],

    /** Music metadata */
    music?: OpenGraphMusic,

    /** Metadata for articles */
    article?: OpenGraphArticle,

    /** Metadata for books */
    book?: OpenGraphBook,

    /** Metadata for profile:* tags */
    profile?: OpenGraphProfile,

    /** Metadata for payment:* tags */
    payment?: OpenGraphPayment,
}

export interface OpenGraphImage {
    url: string,
    /** Alternate image URL for HTTPS */
    secureUrl?: string,
    /** Image MIME type */
    type?: string,
    width?: number,
    height?: number,
    alt?: string
}

export interface OpenGraphAudio {
    url?: string,
    secureUrl?: string,
    type?: string
}

export interface OpenGraphVideo {
    url?: string,
    secureUrl?: string,
    type?: string,
    width?: number,
    height?: number,
    duration?: number,
    releaseDate?: string,
    actors?: OpenGraphVideoActor[],
    directors?: string[],
    writers?: string[],
    tags?: string[],
    series?: string,
}

export interface OpenGraphMusic {
    /** Duration of the song in seconds */
    duration?: number,

    /** Release date from music:release_date */
    releaseDate?: string,

    /** Albums that contain this song */
    albums?: OpenGraphMusicAlbum[],

    /** Musician profile URLs */
    musicians?: string[],

    /** Song references on a `music.album` or `music.playlist` object */
    songs?: OpenGraphMusicSongReference[],

    /** Playlist or radio station creator profile URL */
    creator?: string,
}

/** An album reference on a music.song object */
export interface OpenGraphMusicAlbum {
    url: string,
    disc?: number,
    track?: number
}

/** A song reference on a music.album or music.playlist object */
export interface OpenGraphMusicSongReference {
    url: string
    disc?: number
    track?: number
}

export interface OpenGraphVideoActor {
    url: string,
    role?: string
}

export interface OpenGraphArticle {
    /** When the article was first published */
    publishedTime?: string
    /** When the article was last changed */
    modifiedTime?: string,
    /** When the article expires */
    expirationTime?: string,
    /** Author profile URLs */
    authors?: string[],
    /** High-level seciton name */
    section?: string,
    /** Tags for the article */
    tags?: string[]
}

export interface OpenGraphBook {
    /** Author profile URLs */
    authors?: string[],
    /** ISBN of the book */
    isbn?: string,
    /** Release date from book:release_date */
    releaseDate?: string,
    /** Tags for the book */
    tags?: string[]
}

export interface OpenGraphProfile {
    firstName?: string,
    lastName?: string,
    username?: string,
    gender?: string,
}

export interface OpenGraphPayment {
    id?: string,
    description?: string,
    currency?: string,
    expiresAt?: string,
    status?: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | string,
    /** Redirect URL after a successful payment */
    successUrl?: string,
    /** The amount for the payment */
    amount?: string,
}

export type OpenGraphType =
    | "website"
    | "article"
    | "book"
    | "music.song"
    | "music.album"
    | "music.playlist"
    | "music.radio_station"
    | "video.movie"
    | "video.episode"
    | "video.tv_show"
    | "video.other"
    | "payment.link"
    | "profile"
    | (string & {}) // Support Arbitrary Types
