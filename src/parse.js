// @ts-check

/** @typedef {import('./index.js').UnfurlResult} UnfurlResult */
/** @typedef {import('./index.js').OpenGraphData} OpenGraphData */
/** @typedef {import('./index.js').OpenGraphType} OpenGraphType */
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


import { Parser } from 'htmlparser2'
import { parsePositiveInteger, resolveURL } from './helpers.js'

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

    let metaDescription = ""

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

    /** @type {OpenGraphData} */
    const openGraph = {}

    /** @type {OpenGraphImage[]} */
    const ogImages = []

    /** @type {OpenGraphImage | undefined} */
    let currentImage

    /** @type {OpenGraphAudio} */
    const ogAudio = {}

    /** @type {OpenGraphVideo} */
    const ogVideo = {}

    /** @type {string[]} */
    const localeAlternate = []

    /** @type {OpenGraphMusic} */
    const ogMusic = {}

    /** @type {OpenGraphArticle} */
    const ogArticle = {}

    /** @type {OpenGraphBook} */
    const ogBook = {}

    /** @type {OpenGraphProfile} */
    const ogProfile = {}

    /** @type {OpenGraphPayment} */
    const ogPayment = {}

    /** @type {OpenGraphMusicAlbum | undefined} */
    let currentMusicAlbum

    /** @type {OpenGraphMusicSongReference | undefined} */
    let currentMusicSong

    /** @type {OpenGraphVideoActor | undefined} */
    let currentVideoActor

    const parser = new Parser({
        onopentag(name, attributes) {
            if (name === 'title' && !titleCaptured) {
                inTitle = true
            }

            if (name === 'meta') {
                const metaName = (attributes.property ?? attributes.name)?.toLowerCase()
                const content = attributes.content?.trim()

                if (!content) {
                    if (metaName === 'og:image' || metaName === 'og:image:url') { currentImage = undefined }
                    if (metaName === 'music:album') { currentMusicAlbum = undefined }
                    if (metaName === 'music:song') { currentMusicSong = undefined }
                    if (metaName === 'video:actor') { currentVideoActor = undefined }
                    return
                }

                if (!metaDescription && metaName === 'description') { metaDescription = content }
                if (!author && metaName === 'author') { author = content }
                if (!themeColor && metaName === 'theme-color') { themeColor = content }

                if (metaName === 'og:title') { openGraph.title = content }
                if (metaName === 'og:description') { openGraph.description = content }
                if (metaName === 'og:url') {
                    const ogUrl = resolveURL(content, url)
                    if (ogUrl) { openGraph.url = ogUrl }
                }
                if (metaName === 'og:site_name') { openGraph.siteName = content }

                if (metaName === 'og:type') {
                    openGraph.type = /** @type {OpenGraphType} */ (content)
                }

                if (metaName === 'og:image' || metaName === 'og:image:url') {
                    const imgUrl = resolveURL(content, url)
                    currentImage = imgUrl ? { url: imgUrl } : undefined
                    if (currentImage) { ogImages.push(currentImage) }
                }
                if (metaName === 'og:image:secure_url' && currentImage) {
                    const secureUrl = resolveURL(content, url)
                    if (secureUrl) { currentImage.secureUrl = secureUrl }
                }
                if (metaName === 'og:image:type' && currentImage) {
                    currentImage.type = content
                }
                if (metaName === 'og:image:width' && currentImage) {
                    const width = parsePositiveInteger(content)
                    if (width) { currentImage.width = width }
                }
                if (metaName === 'og:image:height' && currentImage) {
                    const height = parsePositiveInteger(content)
                    if (height) { currentImage.height = height }
                }
                if (metaName === 'og:image:alt' && currentImage) {
                    currentImage.alt = content
                }

                if (metaName === 'og:audio' || metaName === 'og:audio:url') {
                    ogAudio.url = resolveURL(content, url)
                }
                if (metaName === 'og:audio:secure_url') {
                    ogAudio.secureUrl = resolveURL(content, url)
                }
                if (metaName === 'og:audio:type') {
                    ogAudio.type = content
                }

                if (metaName === 'og:video' || metaName === 'og:video:url') {
                    ogVideo.url = resolveURL(content, url)
                }
                if (metaName === 'og:video:secure_url') {
                    ogVideo.secureUrl = resolveURL(content, url)
                }
                if (metaName === 'og:video:type') {
                    ogVideo.type = content
                }
                if (metaName === 'og:video:width') {
                    ogVideo.width = parsePositiveInteger(content)
                }
                if (metaName === 'og:video:height') {
                    ogVideo.height = parsePositiveInteger(content)
                }

                if (metaName === 'og:determiner') {
                    openGraph.determiner = /** @type {OpenGraphData["determiner"]} */ (content)
                }

                if (metaName === 'og:locale') {
                    openGraph.locale = /** @type {OpenGraphData["locale"]} */ (content)
                }
                if (metaName === 'og:locale:alternate') {
                    localeAlternate.push(content)
                }

                if (metaName === 'music:duration') {
                    const duration = parsePositiveInteger(content)
                    if (duration) { ogMusic.duration = duration }
                }
                if (metaName === 'music:release_date') {
                    ogMusic.releaseDate = content
                }
                if (metaName === 'music:album') {
                    const albumUrl = resolveURL(content, url)
                    currentMusicAlbum = albumUrl ? { url: albumUrl } : undefined
                    if (currentMusicAlbum) {
                        ogMusic.albums ??= []
                        ogMusic.albums.push(currentMusicAlbum)
                    }
                }
                if (metaName === 'music:album:disc' && currentMusicAlbum) {
                    const disc = parsePositiveInteger(content)
                    if (disc) { currentMusicAlbum.disc = disc }
                }
                if (metaName === 'music:album:track' && currentMusicAlbum) {
                    const track = parsePositiveInteger(content)
                    if (track) { currentMusicAlbum.track = track }
                }
                if (metaName === 'music:musician') {
                    const musicianUrl = resolveURL(content, url)
                    if (musicianUrl) {
                        ogMusic.musicians ??= []
                        ogMusic.musicians.push(musicianUrl)
                    }
                }

                if (metaName === 'music:song') {
                    const songUrl = resolveURL(content, url)
                    currentMusicSong = songUrl ? { url: songUrl } : undefined
                    if (currentMusicSong) {
                        ogMusic.songs ??= []
                        ogMusic.songs.push(currentMusicSong)
                    }
                }
                if (metaName === 'music:song:disc' && currentMusicSong) {
                    const disc = parsePositiveInteger(content)
                    if (disc) { currentMusicSong.disc = disc }
                }
                if (metaName === 'music:song:track' && currentMusicSong) {
                    const track = parsePositiveInteger(content)
                    if (track) { currentMusicSong.track = track }
                }

                if (metaName === 'music:creator') {
                    const creatorUrl = resolveURL(content, url)
                    if (creatorUrl) { ogMusic.creator = creatorUrl }
                }

                if (metaName === 'video:duration') {
                    const duration = parsePositiveInteger(content)
                    if (duration) { ogVideo.duration = duration }
                }
                if (metaName === 'video:release_date') {
                    ogVideo.releaseDate = content
                }
                if (metaName === 'video:actor') {
                    const actorUrl = resolveURL(content, url)
                    currentVideoActor = actorUrl ? { url: actorUrl } : undefined
                    if (currentVideoActor) {
                        ogVideo.actors ??= []
                        ogVideo.actors.push(currentVideoActor)
                    }
                }
                if (metaName === 'video:actor:role' && currentVideoActor) {
                    currentVideoActor.role = content
                }

                if (metaName === 'video:director') {
                    const directorUrl = resolveURL(content, url)
                    if (directorUrl) {
                        ogVideo.directors ??= []
                        ogVideo.directors.push(directorUrl)
                    }
                }

                if (metaName === 'video:writer') {
                    const writerUrl = resolveURL(content, url)
                    if (writerUrl) {
                        ogVideo.writers ??= []
                        ogVideo.writers.push(writerUrl)
                    }
                }

                if (metaName === 'video:tag') {
                    ogVideo.tags ??= []
                    ogVideo.tags.push(content)
                }

                if (metaName === 'video:series') {
                    const seriesUrl = resolveURL(content, url)
                    if (seriesUrl) {
                        ogVideo.series = seriesUrl
                    }
                }

                if (metaName === 'article:published_time') {
                    ogArticle.publishedTime = content
                }
                if (metaName === 'article:modified_time') {
                    ogArticle.modifiedTime = content
                }
                if (metaName === 'article:expiration_time') {
                    ogArticle.expirationTime = content
                }
                if (metaName === 'article:author') {
                    const authorUrl = resolveURL(content, url)
                    if (authorUrl) {
                        ogArticle.authors ??= []
                        ogArticle.authors.push(authorUrl)
                    }
                }

                if (metaName === 'article:section') {
                    ogArticle.section = content
                }
                if (metaName === 'article:tag') {
                    ogArticle.tags ??= []
                    ogArticle.tags.push(content)
                }

                if (metaName === 'book:author') {
                    const authorUrl = resolveURL(content, url)
                    if (authorUrl) {
                        ogBook.authors ??= []
                        ogBook.authors.push(authorUrl)
                    }
                }
                if (metaName === 'book:isbn') {
                    ogBook.isbn = content
                }
                if (metaName === 'book:release_date') {
                    ogBook.releaseDate = content
                }
                if (metaName === 'book:tag') {
                    ogBook.tags ??= []
                    ogBook.tags.push(content)
                }

                if (metaName === "profile:first_name") {
                    ogProfile.firstName = content
                }
                if (metaName === "profile:last_name") {
                    ogProfile.lastName = content
                }
                if (metaName === "profile:username") {
                    ogProfile.username = content
                }
                if (metaName === "profile:gender") {
                    ogProfile.gender = content
                }

                if (metaName === "payment:description") {
                    ogPayment.description = content
                }
                if (metaName === "payment:currency") {
                    ogPayment.currency = content
                }
                if (metaName === "payment:expires_at") {
                    ogPayment.expiresAt = content
                }
                if (metaName === "payment:id") {
                    ogPayment.id = content
                }
                if (metaName === "payment:status") {
                    ogPayment.status = content
                }
                if (metaName === 'payment:success_url') {
                    const successUrl = resolveURL(content, url)
                    if (successUrl) { ogPayment.successUrl = successUrl }
                }
                if (metaName === 'payment:amount') {
                    ogPayment.amount = content
                }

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

    const htmlTitle = titleBuffer.trim()
    const title = openGraph.title ?? htmlTitle
    const description = openGraph.description ?? metaDescription
    const favicon = icon ?? appleTouchIcon

    if (ogImages.length > 0) {
        openGraph.images = ogImages
    }
    const image = ogImages?.[0]

    if (ogAudio.url) {
        openGraph.audio = ogAudio
    }

    if (ogVideo.url || ogVideo.duration !== undefined || ogVideo.releaseDate || ogVideo.actors?.length || ogVideo.directors?.length || ogVideo.writers?.length || ogVideo.tags?.length || ogVideo.series) {
        openGraph.video = ogVideo
    }

    if (!openGraph.determiner) {
        openGraph.determiner = ""
    }

    if (!openGraph.locale) {
        openGraph.locale = "en_US"
    }

    if (localeAlternate.length > 0) {
        openGraph.localeAlternate = localeAlternate
    }

    if (Object.keys(ogMusic).length > 0) {
        openGraph.music = ogMusic
    }

    if (Object.keys(ogBook).length > 0) {
        openGraph.book = ogBook
    }

    if (Object.keys(ogProfile).length > 0) {
        openGraph.profile = ogProfile
    }

    if (ogPayment.description || ogPayment.currency || ogPayment.expiresAt || ogPayment.id || ogPayment.status || ogPayment.successUrl || ogPayment.amount) {
        openGraph.payment = ogPayment
    }

    if (ogArticle.publishedTime || ogArticle.modifiedTime || ogArticle.expirationTime || ogArticle.authors?.length || ogArticle.section || ogArticle.tags?.length) {
        openGraph.article = ogArticle
    }

    return {
        url: url.href,
        title,
        description,
        favicon,
        icon,
        appleTouchIcon,
        author,
        canonicalUrl,
        themeColor,
        og: openGraph,
        image,
    }
}
