// @ts-check

import { resolveURL, parsePositiveInteger } from './helpers.js'

/** @typedef {import('./index.js').OpenGraphData} OpenGraphData */
/** @typedef {import('./index.js').OpenGraphImage} OpenGraphImage */
/** @typedef {import('./index.js').OpenGraphAudio} OpenGraphAudio */
/** @typedef {import('./index.js').OpenGraphVideo} OpenGraphVideo */
/** @typedef {import('./index.js').OpenGraphMusic} OpenGraphMusic */
/** @typedef {import('./index.js').OpenGraphMusicAlbum} OpenGraphMusicAlbum */
/** @typedef {import('./index.js').OpenGraphMusicSongReference} OpenGraphMusicSongReference */
/** @typedef {import('./index.js').OpenGraphVideoActor} OpenGraphVideoActor */
/** @typedef {import('./index.js').OpenGraphArticle} OpenGraphArticle */
/** @typedef {import('./index.js').OpenGraphBook} OpenGraphBook */
/** @typedef {import('./index.js').OpenGraphProfile} OpenGraphProfile */
/** @typedef {import('./index.js').OpenGraphPayment} OpenGraphPayment */

export class OpenGraphParser {

    /** @type {OpenGraphData} */
    #openGraph = {}

    /** @type {URL} */
    #url

    /** @type {OpenGraphImage[]} */
    #images = []

    /** @type {OpenGraphImage | undefined} */
    #currentImage

    /** @type {OpenGraphAudio} */
    #audio = {}

    /** @type {OpenGraphVideo} */
    #video = {}

    /** @type {OpenGraphVideoActor | undefined} */
    #currentVideoActor

    /** @type {OpenGraphMusic} */
    #music = {}

    /** @type {OpenGraphMusicAlbum | undefined} */
    #currentMusicAlbum

    /** @type {OpenGraphMusicSongReference | undefined} */
    #currentMusicSong

    /** @type {OpenGraphArticle} */
    #article = {}

    /** @type {OpenGraphBook} */
    #book = {}

    /** @type {OpenGraphProfile} */
    #profile = {}

    /** @type {OpenGraphPayment} */
    #payment = {}

    /** @type {string[]} */
    #localeAlternate = []

    /**
     * @param {string | URL} url
     */
    constructor(url) {
        this.#url = new URL(url)
    }

    /**
     * Process a metadata field to extract Open Graph info
     * @param {string | undefined} metaName The name of the metadata field
     * @param {string | undefined} content The metadata field content
     */
    processMetadata(metaName, content) {

        if (!content) {
            if (metaName === 'og:image' || metaName === 'og:image:url') {
                this.#currentImage = undefined
            }
            if (metaName === 'music:album') { this.#currentMusicAlbum = undefined }
            if (metaName === 'music:song') { this.#currentMusicSong = undefined }
            if (metaName === 'video:actor') { this.#currentVideoActor = undefined }
            return
        }

        if (metaName === 'og:title') { this.#openGraph.title = content }

        if (metaName === 'og:description') { this.#openGraph.description = content }

        if (metaName === 'og:url') {
            const ogUrl = resolveURL(content, this.#url)
            if (ogUrl) { this.#openGraph.url = ogUrl }
        }

        if (metaName === 'og:site_name') { this.#openGraph.siteName = content }

        if (metaName === 'og:type') { this.#openGraph.type = content }


        this.#processImage(metaName, content)

        this.#processAudio(metaName, content)

        this.#processVideo(metaName, content)

        this.#processMusic(metaName, content)

        this.#processArticle(metaName, content)

        this.#processBook(metaName, content)

        this.#processProfile(metaName, content)

        this.#processPayment(metaName, content)

        this.#processLocale(metaName, content)

    }

    // IMAGE
    // -----

    /**
     * Process image metadata
     * @param {string | undefined} metaName The name of the metadata field
     * @param {string} content The metadata field contents
     */
    #processImage(metaName, content) {

        if (metaName === 'og:image' || metaName === 'og:image:url') {
            const url = resolveURL(content, this.#url)
            this.#currentImage = url ? { url } : undefined
            if (this.#currentImage) { this.#images.push(this.#currentImage) }
        }

        if (metaName === 'og:image:secure_url' && this.#currentImage) {
            const secureUrl = resolveURL(content, this.#url)
            if (secureUrl) { this.#currentImage.secureUrl = secureUrl }
        }

        if (metaName === 'og:image:type' && this.#currentImage) {
            this.#currentImage.type = content
        }

        if (metaName === 'og:image:width' && this.#currentImage) {
            const width = parsePositiveInteger(content)
            if (width) { this.#currentImage.width = width }
        }

        if (metaName === 'og:image:height' && this.#currentImage) {
            const height = parsePositiveInteger(content)
            if (height) { this.#currentImage.height = height }
        }

        if (metaName === 'og:image:alt' && this.#currentImage) {
            this.#currentImage.alt = content
        }

    }

    // AUDIO
    // -----

    /**
     * Process audio metadata
     * @param {string | undefined} metaName The metadata field name
     * @param {string} content The metadata value
     */
    #processAudio(metaName, content) {
        if (metaName === 'og:audio' || metaName === 'og:audio:url') {
            this.#audio.url = resolveURL(content, this.#url)
        }

        if (metaName === 'og:audio:secure_url') {
            this.#audio.secureUrl = resolveURL(content, this.#url)
        }

        if (metaName === 'og:audio:type') {
            this.#audio.type = content
        }
    }

    // VIDEO
    // -----

    /**
     * Process video metadata
     * @param {string | undefined} metaName The metadata field name
     * @param {string} content The metadata value
     */
    #processVideo(metaName, content) {
        if (metaName === 'og:video' || metaName === 'og:video:url') {
            this.#video.url = resolveURL(content, this.#url)
        }

        if (metaName === 'og:video:secure_url') {
            this.#video.secureUrl = resolveURL(content, this.#url)
        }

        if (metaName === 'og:video:type') {
            this.#video.type = content
        }

        if (metaName === 'og:video:width') {
            this.#video.width = parsePositiveInteger(content)
        }

        if (metaName === 'og:video:height') {
            this.#video.height = parsePositiveInteger(content)
        }

        if (metaName === 'video:duration') {
            const duration = parsePositiveInteger(content)
            if (duration) { this.#video.duration = duration }
        }

        if (metaName === 'video:release_date') {
            this.#video.releaseDate = content
        }

        if (metaName === 'video:actor') {
            const actorUrl = resolveURL(content, this.#url)
            this.#currentVideoActor = actorUrl ? { url: actorUrl } : undefined
            if (this.#currentVideoActor) {
                this.#video.actors ??= []
                this.#video.actors.push(this.#currentVideoActor)
            }
        }

        if (metaName === 'video:actor:role' && this.#currentVideoActor) {
            this.#currentVideoActor.role = content
        }

        if (metaName === 'video:director') {
            const directorUrl = resolveURL(content, this.#url)
            if (directorUrl) {
                this.#video.directors ??= []
                this.#video.directors.push(directorUrl)
            }
        }

        if (metaName === 'video:writer') {
            const writerUrl = resolveURL(content, this.#url)
            if (writerUrl) {
                this.#video.writers ??= []
                this.#video.writers.push(writerUrl)
            }
        }

        if (metaName === 'video:tag') {
            this.#video.tags ??= []
            this.#video.tags.push(content)
        }

        if (metaName === 'video:series') {
            const seriesUrl = resolveURL(content, this.#url)
            if (seriesUrl) { this.#video.series = seriesUrl }
        }
    }

    // MUSIC
    // -----

    /**
     * Process music meta tags
     * @param {string | undefined} metaName The meta tag name
     * @param {string} content The meta tag content
     */
    #processMusic(metaName, content) {
        if (metaName === 'music:duration') {
            const duration = parsePositiveInteger(content)
            if (duration) { this.#music.duration = duration }
        }

        if (metaName === 'music:release_date') {
            this.#music.releaseDate = content
        }

        if (metaName === 'music:album') {
            const albumUrl = resolveURL(content, this.#url)
            this.#currentMusicAlbum = albumUrl ? { url: albumUrl } : undefined
            if (this.#currentMusicAlbum) {
                this.#music.albums ??= []
                this.#music.albums.push(this.#currentMusicAlbum)
            }
        }

        if (metaName === 'music:album:disc' && this.#currentMusicAlbum) {
            const disc = parsePositiveInteger(content)
            if (disc) { this.#currentMusicAlbum.disc = disc }
        }

        if (metaName === 'music:album:track' && this.#currentMusicAlbum) {
            const track = parsePositiveInteger(content)
            if (track) { this.#currentMusicAlbum.track = track }
        }

        if (metaName === 'music:musician') {
            const musicianUrl = resolveURL(content, this.#url)
            if (musicianUrl) {
                this.#music.musicians ??= []
                this.#music.musicians.push(musicianUrl)
            }
        }

        if (metaName === 'music:song') {
            const songUrl = resolveURL(content, this.#url)
            this.#currentMusicSong = songUrl ? { url: songUrl } : undefined
            if (this.#currentMusicSong) {
                this.#music.songs ??= []
                this.#music.songs.push(this.#currentMusicSong)
            }
        }

        if (metaName === 'music:song:disc' && this.#currentMusicSong) {
            const disc = parsePositiveInteger(content)
            if (disc) { this.#currentMusicSong.disc = disc }
        }

        if (metaName === 'music:song:track' && this.#currentMusicSong) {
            const track = parsePositiveInteger(content)
            if (track) { this.#currentMusicSong.track = track }
        }

        if (metaName === 'music:creator') {
            const creatorUrl = resolveURL(content, this.#url)
            if (creatorUrl) { this.#music.creator = creatorUrl }
        }
    }

    // ARTICLE
    // -------

    /**
     * Process article meta tags
     * @param {string | undefined} metaName The meta tag name
     * @param {string} content The meta tag content
     */
    #processArticle(metaName, content) {
        if (metaName === 'article:published_time') {
            this.#article.publishedTime = content
        }

        if (metaName === 'article:modified_time') {
            this.#article.modifiedTime = content
        }

        if (metaName === 'article:expiration_time') {
            this.#article.expirationTime = content
        }

        if (metaName === 'article:author') {
            const authorUrl = resolveURL(content, this.#url)
            if (authorUrl) {
                this.#article.authors ??= []
                this.#article.authors.push(authorUrl)
            }
        }

        if (metaName === 'article:section') {
            this.#article.section = content
        }

        if (metaName === 'article:tag') {
            this.#article.tags ??= []
            this.#article.tags.push(content)
        }
    }

    // BOOK
    // ----

    /**
     * Process book meta tags
     * @param {string | undefined} metaName The meta tag name
     * @param {string} content The meta tag content
     */
    #processBook(metaName, content) {
        if (metaName === 'book:author') {
            const authorUrl = resolveURL(content, this.#url)
            if (authorUrl) {
                this.#book.authors ??= []
                this.#book.authors.push(authorUrl)
            }
        }

        if (metaName === 'book:isbn') {
            this.#book.isbn = content
        }

        if (metaName === 'book:release_date') {
            this.#book.releaseDate = content
        }

        if (metaName === 'book:tag') {
            this.#book.tags ??= []
            this.#book.tags.push(content)
        }
    }

    // PROFILE
    // -------

    /**
     * Process profile meta tags
     * @param {string | undefined} metaName The meta tag name
     * @param {string} content The meta tag content
     */
    #processProfile(metaName, content) {
        if (metaName === 'profile:first_name') {
            this.#profile.firstName = content
        }

        if (metaName === 'profile:last_name') {
            this.#profile.lastName = content
        }

        if (metaName === 'profile:username') {
            this.#profile.username = content
        }

        if (metaName === 'profile:gender') {
            this.#profile.gender = content
        }
    }

    // PAYMENT
    // -------

    /**
     * Process payment meta tags
     * @param {string | undefined} metaName 
     * @param {string} content 
     */
    #processPayment(metaName, content) {
        if (metaName === 'payment:description') {
            this.#payment.description = content
        }

        if (metaName === 'payment:currency') {
            this.#payment.currency = content
        }

        if (metaName === 'payment:expires_at') {
            this.#payment.expiresAt = content
        }

        if (metaName === 'payment:id') {
            this.#payment.id = content
        }

        if (metaName === 'payment:status') {
            this.#payment.status = content
        }

        if (metaName === 'payment:success_url') {
            const successUrl = resolveURL(content, this.#url)
            if (successUrl) { this.#payment.successUrl = successUrl }
        }

        if (metaName === 'payment:amount') {
            this.#payment.amount = content
        }
    }

    // LOCALE
    // ------

    /**
     * Process locale meta tags
     * @param {string | undefined} metaName The meta tag name
     * @param {string} content The meta tag content
     */
    #processLocale(metaName, content) {
        if (metaName === 'og:determiner') {
            this.#openGraph.determiner = /** @type {OpenGraphData["determiner"]} */ (content)
        }

        if (metaName === 'og:locale') {
            this.#openGraph.locale = /** @type {OpenGraphData["locale"]} */ (content)
        }

        if (metaName === 'og:locale:alternate') {
            this.#localeAlternate.push(content)
        }
    }

    // RESULT
    // ------

    /** Get the parsed Open Graph data */
    result() {

        if (this.#images.length) {
            this.#openGraph.images = this.#images
        }

        if (this.#audio.url) {
            this.#openGraph.audio = this.#audio
        }

        const containsVideoDetails = this.#video.url
            || this.#video.duration !== undefined
            || this.#video.releaseDate
            || this.#video.actors?.length
            || this.#video.directors?.length
            || this.#video.writers?.length
            || this.#video.tags?.length
            || this.#video.series
        if (containsVideoDetails) {
            this.#openGraph.video = this.#video
        }

        if (Object.keys(this.#music).length) {
            this.#openGraph.music = this.#music
        }

        if (Object.keys(this.#article).length) {
            this.#openGraph.article = this.#article
        }

        if (Object.keys(this.#book).length) {
            this.#openGraph.book = this.#book
        }

        if (Object.keys(this.#profile).length) {
            this.#openGraph.profile = this.#profile
        }

        if (Object.keys(this.#payment).length) {
            this.#openGraph.payment = this.#payment
        }

        if (!this.#openGraph.determiner) {
            this.#openGraph.determiner = ''
        }

        if (!this.#openGraph.locale) {
            this.#openGraph.locale = 'en_US'
        }

        if (this.#localeAlternate.length) {
            this.#openGraph.localeAlternate = this.#localeAlternate
        }

        return this.#openGraph
    }

}
