// @ts-check

import { parse } from '../src/parse.js'

import { describe, it, expect } from 'vitest'

describe('parse', () => {

    // ===
    // URL
    // ===

    describe('url', () => {

        it('returns the base url', () => {
            const html = '<html><title>Test</title></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.url).toBe(url.href)
        })

    })

    // =====
    // TITLE
    // =====

    describe('title', () => {

        it('returns the title', () => {
            const html = '<html><title>Test</title></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.title).toBe('Test')
        })

        it('extracts and trims the title', () => {
            const html = '<html><title>  Hello World  </title></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.title).toBe('Hello World')
        })

        it('decodes HTML entries split across text chunks', () => {
            const html = '<html><title>Tom &amp; Jerry</title></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.title).toBe('Tom & Jerry')
        })

        it('omits the title when missing or empty', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.title).toBe('')
        })

    })

    // ===========
    // DESCRIPTION
    // ===========

    describe('description', () => {

        it('extracts the description', () => {
            const html = '<html><meta name="description" content="Hello"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.description).toBe('Hello')
        })

        // ?? Should we actually trim the contents?
        it('trims the description', () => {
            const html = '<html><meta name="description" content="  Hello  "></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.description).toBe('Hello')
        })

        it('omits description when missing', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.description).toBe('')
        })

        it('handles case-insensitive description', () => {
            const html = '<html><meta name="DESCRIPTION" content="Hello"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.description).toBe('Hello')
        })

    })

    // =====
    // ICONS
    // =====

    describe('icon', () => {

        it('extracts and resolves relative icon links', () => {
            const html = '<html><link rel="icon" href="/favicon.ico"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.icon).toBe('http://example.com/favicon.ico')
        })

        it('handles shortcut icon rel attribute', () => {
            const html = '<html><link rel="shortcut icon" href="/favicon.ico"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.icon).toBe('http://example.com/favicon.ico')
        })

        it('omits icon when missing', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.icon).toBe(undefined)
        })

        it('extracts apple touch icon', () => {
            const html = '<html><link rel="apple-touch-icon" href="/icon.png"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.appleTouchIcon).toBe('http://example.com/icon.png')
        })

        it('omits apple touch icon when missing', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.appleTouchIcon).toBe(undefined)
        })

        it('extracts favicon', () => {
            const html = '<html><link rel="icon" href="/favicon.ico"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.favicon).toBe('http://example.com/favicon.ico')
        })

        it('omits favicon when missing', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.favicon).toBe(undefined)
        })

        it('uses apple touch icon as favicon if icon missing', () => {
            const html = '<html><link rel="apple-touch-icon" href="/icon.png"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.favicon).toBe('http://example.com/icon.png')
        })

        it('prefers icon over apple touch icon', () => {
            const html = '<html><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/icon.png"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.favicon).toBe('http://example.com/favicon.ico')
        })

    })

    // ======
    // AUTHOR
    // ======

    describe('author', () => {

        it('extracts author', () => {
            const html = '<html><meta name="author" content="John Doe"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.author).toBe('John Doe')
        })

        it('handles case-insensitive meta author', () => {
            const html = '<html><meta name="AUTHOR" content="Jane Doe"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.author).toBe('Jane Doe')
        })

        it('omits author when missing', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.author).toBe(undefined)
        })
    })

    // =============
    // CANONICAL URL
    // =============

    describe('canonical url', () => {

        it('extracts absolute canonical url', () => {
            const html = '<html><link rel="canonical" href="http://example.com/posts/1"></html>'
            const url = new URL('http://example.com/posts/1')
            const result = parse(html, url)
            expect(result.canonicalUrl).toBe('http://example.com/posts/1')
        })

        it('resolves relative canonical url against base url', () => {
            const html = '<html><link rel="canonical" href="/posts/1"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.canonicalUrl).toBe('http://example.com/posts/1')
        })

        it('ignores empty canonical href', () => {
            const html = '<html><link rel="canonical" href=""></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.canonicalUrl).toBe(undefined)
        })

    })

    // ===========
    // THEME COLOR
    // ===========

    describe('theme color', () => {

        it('extracts theme color', () => {
            const html = '<html><meta name="theme-color" content="#fff"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.themeColor).toBe('#fff')
        })

        it('ignores missing theme color', () => {
            const html = '<html></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.themeColor).toBe(undefined)
        })

        it('handles case-insensitive meta theme-color', () => {
            const html = '<html><meta name="THEME-COLOR" content="#000"></html>'
            const url = new URL('http://example.com')
            const result = parse(html, url)
            expect(result.themeColor).toBe('#000')
        })

    })

})

// ===================
// OPEN GRAPH PROTOCOL
// ===================

describe('open graph protocol', () => {

    it('extracts open-graph text and url tags', () => {
        const html = `
            <meta property="og:title" content="Test Title">
            <meta property="og:url" content="/articles/1">
            <meta property="og:description" content="Test Description">
            <meta property="og:site_name" content="Example">
        `
        const url = new URL("https://example.com/articles/1?ref=home")
        const result = parse(html, url)
        expect(result.og?.title).toBe('Test Title')
        expect(result.og?.url).toBe('https://example.com/articles/1')
        expect(result.og?.description).toBe('Test Description')
        expect(result.og?.siteName).toBe('Example')
        expect(result.title).toBe('Test Title')
        expect(result.description).toBe('Test Description')
        expect(result.url).toBe(url.href)
    })

    it('does not replace a valid og:url with an invalid URL', () => {
        const html = `
            <meta property="og:url" content="/article">
            <meta property="og:url" content="http://[invalid">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.url).toBe('https://example.com/article')
    })

    // ?? Should og:title override html title? maybe it's better to keep them separate?
    it('prefers og:title and og:description over standard HTML tags', () => {
        const html = `
            <title>HTML Title</title>
            <meta name="description" content="HTML Desc">
            <meta property="og:description" content="OG Desc">
            <meta property="og:title" content="OG Title">
        `
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.title).toBe('OG Title')
        expect(result.description).toBe('OG Desc')
        expect(result.og?.title).toBe('OG Title')
        expect(result.og?.description).toBe('OG Desc')
    })

    it('supports open-graph tags declared with name instead of property', () => {
        const html = `
            <meta name="og:title" content="OG Title">
            <meta name="og:description" content="OG Desc">
        `
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.og?.title).toBe('OG Title')
        expect(result.og?.description).toBe('OG Desc')
    })

    it('extracts og:image', () => {
        const html = '<meta property="og:image" content="image.jpg">'
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.og?.images?.[0].url).toBe('http://example.com/image.jpg')
    })

    it('extracts og:image with width, height and alt', () => {
        const html = `
            <meta property="og:image" content="image.jpg">
            <meta property="og:image:width" content="100">
            <meta property="og:image:height" content="200">
            <meta property="og:image:alt" content="Alt Text">
        `
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.og?.images?.[0]).toStrictEqual({
            url: 'http://example.com/image.jpg',
            width: 100,
            height: 200,
            alt: 'Alt Text'
        })
    })

    it('handles multiple og:image', () => {
        const html = `
            <meta property="og:image" content="image1.jpg">
            <meta property="og:image" content="image2.jpg">
            <meta property="og:image" content="image3.jpg">
        `
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.og?.images?.[0].url).toBe('http://example.com/image1.jpg')
        expect(result.og?.images?.[1].url).toBe('http://example.com/image2.jpg')
        expect(result.og?.images?.[2].url).toBe('http://example.com/image3.jpg')
    })

    it('associates metadata with each image when multiple og:image tags exist', () => {
        const html = `
            <meta property="og:image" content="https://example.com/1.png" />
            <meta property="og:image:width" content="800" />
            <meta property="og:image" content="https://example.com/2.png" />
            <meta property="og:image:alt" content="Second" />
        `

        const result = parse(html, "https://example.com")
        expect(result.og?.images?.[0].url).toBe('https://example.com/1.png')
        expect(result.og?.images?.[1].url).toBe('https://example.com/2.png')
        expect(result.og?.images?.[0].width).toBe(800)
        expect(result.og?.images?.[1].alt).toBe('Second')
        expect(result.og?.images?.[1].width).toBe(undefined)
    })

    it('associates secure URLs and MIME types with their image', () => {
        const html = `
            <meta property="og:image:secure_url" content="/orphan.png">
            <meta property="og:image:type" content="image/orphan">
            <meta property="og:image" content="/one.png">
            <meta property="og:image:secure_url" content="/secure/one.png">
            <meta property="og:image:type" content="image/png">
            <meta property="og:image:url" content="/two.jpg">
            <meta property="og:image:secure_url" content="https://cdn.example/two.jpg">
            <meta property="og:image:type" content="image/jpeg">
        `

        const result = parse(html, 'https://example.com')
        expect(result.og?.images).toStrictEqual([
            { url: 'https://example.com/one.png', secureUrl: 'https://example.com/secure/one.png', type: 'image/png' },
            { url: 'https://example.com/two.jpg', secureUrl: 'https://cdn.example/two.jpg', type: 'image/jpeg' },
        ])
        expect(result.image).toStrictEqual(result.og?.images?.[0])
    })

    it.each([
        '<meta property="og:image" content="http://[invalid">',
        '<meta property="og:image" content="">',
        '<meta property="og:image:url">',
    ])('does not attach properties of an invalid image to the previous image', (invalidImage) => {
        const html = `
            <meta property="og:image" content="/one.png">
            ${invalidImage}
            <meta property="og:image:secure_url" content="/wrong.png">
            <meta property="og:image:type" content="image/wrong">
            <meta property="og:image:width" content="100">
            <meta property="og:image:alt" content="Wrong image">
            <meta property="og:image" content="/two.png">
            <meta property="og:image:secure_url" content="http://[invalid">
            <meta property="og:image:type" content="image/png">
        `

        const result = parse(html, 'https://example.com')
        expect(result.og?.images).toStrictEqual([
            { url: 'https://example.com/one.png' },
            { url: 'https://example.com/two.png', type: 'image/png' },
        ])
    })

    it("ignores invalid og:image dimensions", () => {
        const html = `
          <meta property="og:image" content="https://example.com/1.png" />
          <meta property="og:image:width" content="auto" />
          <meta property="og:image:height" content="-10" />
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.images?.[0].url).toBe('https://example.com/1.png')
        expect(result.og?.images?.[0].width).toBe(undefined)
        expect(result.og?.images?.[0].height).toBe(undefined)
    })

    it('extracts og:type', () => {
        const html = `<meta property="og:type" content="article">`
        const result = parse(html, "http://example.com")
        expect(result.og?.type).toBe('article')
    })

    it('extracts og:audio', () => {
        const html = `<meta property="og:audio" content="audio.mp3">`
        const result = parse(html, "http://example.com")
        expect(result.og?.audio?.url).toBe('http://example.com/audio.mp3')
    })

    it('extracts og:audio:url', () => {
        const html = `<meta property="og:audio:url" content="audio.mp3">`
        const result = parse(html, 'https://example.com')
        expect(result.og?.audio?.url).toBe('https://example.com/audio.mp3')
    })

    it('extracts og:audio secure_url and type', () => {
        const html = `
            <meta property="og:audio" content="audio.mp3">
            <meta property="og:audio:secure_url" content="https://example.com/audio.mp3">
            <meta property="og:audio:type" content="audio/mpeg">
        `
        const result = parse(html, "http://example.com")
        expect(result.og?.audio?.url).toBe('http://example.com/audio.mp3')
        expect(result.og?.audio?.secureUrl).toBe('https://example.com/audio.mp3')
        expect(result.og?.audio?.type).toBe('audio/mpeg')
    })

    it('extracts og:video', () => {
        const html = `<meta property="og:video" content="video.mp4">`
        const result = parse(html, "http://example.com")
        expect(result.og?.video?.url).toBe('http://example.com/video.mp4')
    })

    it('extracts og:video:url', () => {
        const html = `<meta property="og:video:url" content="video.mp4">`
        const result = parse(html, 'https://example.com')
        expect(result.og?.video?.url).toBe('https://example.com/video.mp4')
    })

    it('extracts og:video with other metadata', () => {
        const html = `
            <meta property="og:video" content="video.mp4">
            <meta property="og:video:width" content="640">
            <meta property="og:video:height" content="360">
        `
        const result = parse(html, "http://example.com")
        expect(result.og?.video?.url).toBe('http://example.com/video.mp4')
        expect(result.og?.video?.width).toBe(640)
        expect(result.og?.video?.height).toBe(360)
    })

    it('extracts og:determiner', () => {
        const html = `<meta property="og:determiner" content="the">`
        const result = parse(html, "http://example.com")
        expect(result.og?.determiner).toBe('the')
    })

    it('og:determiner defaults to empty string', () => {
        const html = `<html></html>`
        const result = parse(html, "http://example.com")
        expect(result.og?.determiner).toBe('')
    })

    it('extracts og:locale', () => {
        const html = `<meta property="og:locale" content="en_US">`
        const result = parse(html, "http://example.com")
        expect(result.og?.locale).toBe('en_US')
    })

    it('og:locale defaults to en_US', () => {
        const html = `<html></html>`
        const result = parse(html, "http://example.com")
        expect(result.og?.locale).toBe('en_US')
    })

    it('extracts og:locale:alternate', () => {
        const html = `
            <meta property="og:locale:alternate" content="en_GB">
            <meta property="og:locale:alternate" content="fr_FR">
        `
        const result = parse(html, "http://example.com")
        expect(result.og?.localeAlternate).toContain('en_GB')
        expect(result.og?.localeAlternate).toContain('fr_FR')
    })

    it('extracts music.song metadata and resolves referenced URLs', () => {
        const html = `
            <meta property="music:duration" content="215">
            <meta property="music:album" content="/albums/one">
            <meta property="music:album:disc" content="2">
            <meta property="music:album:track" content="4">
            <meta property="music:album" content="https://music.example/albums/two">
            <meta property="music:musician" content="/artists/one">
            <meta property="music:release_date" content="2026-01-15">
            <meta property="og:type" content="music.song">
        `

        const result = parse(html, 'https://example.com/songs/one')

        expect(result.og?.music).toStrictEqual({
            duration: 215,
            albums: [
                { url: 'https://example.com/albums/one', disc: 2, track: 4 },
                { url: 'https://music.example/albums/two' },
            ],
            musicians: ['https://example.com/artists/one'],
            releaseDate: '2026-01-15',
        })
    })

    it('ignores invalid music durations and unresolved music URLs', () => {
        const html = `
            <meta property="og:type" content="music.song">
            <meta property="music:duration" content="unknown">
            <meta property="music:album" content="http://[invalid">
            <meta property="music:musician" content="http://[invalid">
        `

        const result = parse(html, 'https://example.com')

        expect(result.og?.music).toBe(undefined)
    })

    it('returns undefined for missing music metadata', () => {
        const html = `<html></html>`
        const result = parse(html, 'https://example.com')
        expect(result.og?.music).toBe(undefined)
    })

    it('should handle multiple albums', () => {
        const html = `
            <meta property="og:type" content="music.song">
            <meta property="music:album" content="/albums/one">
            <meta property="music:album" content="/albums/two">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.music?.albums).toHaveLength(2)
        expect(result.og?.music?.albums?.[0].url).toBe('https://example.com/albums/one')
        expect(result.og?.music?.albums?.[1].url).toBe('https://example.com/albums/two')
    })

    it.each([
        '',
        '<meta property="og:type" content="website">',
    ])('extracts music metadata regardless of og:type', (typeTag) => {
        const html = `
        ${typeTag}
        <meta property="music:duration" content="215">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.music?.duration).toBe(215)
    })

    it.each([
        '<meta property="music:album" content="http://[invalid">',
        '<meta property="music:album" content="">',
        '<meta property="music:album">',
    ])('does not attach track metadata to a previous invalid album', (invalidAlbum) => {
        const html = `
            <meta property="music:album" content="/albums/one">
            <meta property="music:album:disc" content="1">
            ${invalidAlbum}
            <meta property="music:album:track" content="9">
            <meta property="music:album" content="/albums/two">
            <meta property="music:album:track" content="2">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.music?.albums).toStrictEqual([
            { url: 'https://example.com/albums/one', disc: 1 },
            { url: 'https://example.com/albums/two', track: 2 },
        ])
    })

    it('extracts songs from a music.album', () => {
        const html = `
            <meta property="og:type" content="music.album">
            <meta property="music:song" content="/songs/one">
            <meta property="music:song" content="/songs/two">
            <meta property="music:musician" content="/artists/one">
            <meta property="music:release_date" content="2026-01-15">
        `
        const result = parse(html, "https://example.com/albums/one")
        expect(result.og?.music).toStrictEqual({
            songs: [
                { url: "https://example.com/songs/one" },
                { url: "https://example.com/songs/two" },
            ],
            musicians: ["https://example.com/artists/one"],
            releaseDate: "2026-01-15",
        })
    })

    it.each([
        '<meta property="music:song" content="http://[invalid">',
        '<meta property="music:song" content="">',
        '<meta property="music:song">',
    ])('associates disc and track with the correct song', (invalidSong) => {
        const html = `
            <meta property="music:song" content="/songs/one">
            <meta property="music:song:disc" content="1">
            <meta property="music:song:track" content="2">
            ${invalidSong}
            <meta property="music:song:track" content="9">
            <meta property="music:song" content="/songs/two">
            <meta property="music:song:track" content="3">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.music?.songs).toStrictEqual([
            { url: 'https://example.com/songs/one', disc: 1, track: 2 },
            { url: "https://example.com/songs/two", track: 3 }
        ])
    })

    it('extracts playlist song and creator', () => {
        const html = `
            <meta property="og:type" content="music.playlist">
            <meta property="music:song" content="/songs/one">
            <meta property="music:song:track" content="1">
            <meta property="music:creator" content="/people/one">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.music).toStrictEqual({
            songs: [{ url: 'https://example.com/songs/one', track: 1 }],
            creator: 'https://example.com/people/one'
        })
    })

    it('ignores an invalid music creator URL', () => {
        const html = '<meta property="music:creator" content="https://[invalid">'
        const result = parse(html, 'https://example.com')
        expect(result.og?.music).toBeUndefined()
    })

    it('extracts video.movie duration', () => {
        const html = `
            <meta property="og:type" content="video.movie">
            <meta property="og:video" content="/trailer.mp4">
            <meta property="video:duration" content="7200">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.video).toStrictEqual({
            url: 'https://example.com/trailer.mp4',
            duration: 7200
        })
    })

    it('extracts a video release date', () => {
        const html = `
            <meta property="video:release_date" content="2026-01-15">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video).toStrictEqual({
            releaseDate: '2026-01-15'
        })
    })

    it.each([
        '<meta property="video:actor" content="http://[invalid">',
        '<meta property="video:actor" content="">',
    ])('associates roles with correct actor', (invalidActor) => {
        const html = `
            <meta property="video:actor" content="/people/one">
            <meta property="video:actor:role" content="Protagonist">
            ${invalidActor}
            <meta property="video:actor:role" content="Wrong role">
            <meta property="video:actor" content="/people/two">
            <meta property="video:actor:role" content="Antagonist">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video?.actors).toStrictEqual([
            { url: "https://example.com/people/one", role: "Protagonist" },
            { url: "https://example.com/people/two", role: "Antagonist" },
        ])
    })

    it('extracts director URLs', () => {
        const html = `
            <meta property="video:director" content="/people/one">
            <meta property="video:director" content="https://other.example/people/two">
            <meta property="video:director" content="http://[invalid">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video).toStrictEqual({
            directors: [
                'https://example.com/people/one',
                'https://other.example/people/two',
            ]
        })
    })

    it('extracts writer URLs', () => {
        const html = `
            <meta property="video:writer" content="/people/one">
            <meta property="video:writer" content="https://other.example/people/two">
            <meta property="video:writer" content="http://[invalid">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video).toStrictEqual({
            writers: [
                'https://example.com/people/one',
                'https://other.example/people/two'
            ]
        })
    })

    it('extracts video tags', () => {
        const html = `
            <meta property="video:tag" content="Action">
            <meta property="video:tag" content="Adventure">
            <meta property="video:tag" content="">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video).toStrictEqual({
            tags: ["Action", "Adventure"]
        })
    })

    it('extracts an episode series URL', () => {
        const html = `
            <meta property="og:type" content="video.episode">
            <meta property="video:series" content="/series/one">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.video).toStrictEqual({
            series: "https://example.com/series/one"
        })
    })

    it('extracts an article publication time', () => {
        const html = `
            <meta property="article:published_time" content="2026-01-15T10:00:00Z">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.article).toStrictEqual({
            publishedTime: "2026-01-15T10:00:00Z"
        })
    })

    it.each([
        ['modified_time', 'modifiedTime'],
        ['expiration_time', 'expirationTime']
    ])('extracts article:%s without a publication time', (tag, field) => {
        const html = `
            <meta property="article:${tag}" content="2026-12-31T12:00:00Z">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.article).toStrictEqual({
            [field]: "2026-12-31T12:00:00Z"
        })
    })

    it('extracts article author URLs', () => {
        const html = `
            <meta property="article:author" content="/people/one">
            <meta property="article:author" content="https://other.example/people/two">
            <meta property="article:author" content="">
        `
        const result = parse(html, "https://example.com")
        expect(result.og?.article).toStrictEqual({
            authors: [
                "https://example.com/people/one",
                "https://other.example/people/two"
            ]
        })
    })

    it('extracts an article section', () => {
        const html = `
            <meta property="article:section" content="Technology">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.article).toStrictEqual({ section: 'Technology' })
    })

    it('extracts article tags', () => {
        const html = `
            <meta property="article:tag" content="Software">
            <meta property="article:tag" content="Web">
            <meta property="article:tag" content="">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.article).toStrictEqual({ tags: ['Software', 'Web'] })
    })

    it('extracts book author URLs', () => {
        const html = `
            <meta property="book:author" content="/people/one">
            <meta property="book:author" content="/people/two">
            <meta property="book:author" content="http://[invalid">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.book).toStrictEqual({
            authors: [
                'https://example.com/people/one',
                'https://example.com/people/two',
            ],
        })
    })

    it('extracts a book ISBN', () => {
        const html = `
            <meta property="book:isbn" content="978-0-123456-47-2">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.book).toStrictEqual({
            isbn: '978-0-123456-47-2',
        })
    })

    it('extracts a book release date', () => {
        const html = `
        <meta property="book:release_date" content="2026-01-15">
    `
        const result = parse(html, 'https://example.com')
        expect(result.og?.book).toStrictEqual({ releaseDate: '2026-01-15' })
    })

    it('extracts book tags', () => {
        const html = `
            <meta property="book:tag" content="Fiction">
            <meta property="book:tag" content="Adventure">
            <meta property="book:tag" content="">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.book).toStrictEqual({ tags: ['Fiction', 'Adventure'] })
    })

    it('extracts profile names', () => {
        const html = `
            <meta property="profile:first_name" content="Ada">
            <meta property="profile:last_name" content="Lovelace">
            <meta property="profile:username" content="ada">
            <meta property="profile:gender" content="female">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.profile).toStrictEqual({
            firstName: 'Ada',
            lastName: 'Lovelace',
            username: 'ada',
            gender: 'female'
        })
    })

    it('extracts a payment description', () => {
        const html = `
            <meta property="payment:description" content="Order 123">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({ description: 'Order 123' })
    })

    it('extracts a payment currency', () => {
        const html = `
            <meta property="payment:currency" content="USD">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({ currency: 'USD' })
    })

    it('extracts a payment expiration time', () => {
        const html = `
            <meta property="payment:expires_at" content="2026-12-31T12:00:00Z">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({
            expiresAt: '2026-12-31T12:00:00Z',
        })
    })

    it('extracts a payment ID', () => {
        const html = `
            <meta property="payment:id" content="00123">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({ id: '00123' })
    })

    it.each(['PENDING', 'CUSTOM'])('preserves payment status %s', (status) => {
        const html = `
            <meta property="payment:status" content="${status}">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({ status })
    })

    it('extracts a valid payment success URL', () => {
        const html = `
            <meta property="payment:success_url" content="http://[invalid">
            <meta property="payment:success_url" content="/success">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({
            successUrl: 'https://example.com/success',
        })
    })

    it('preserves a payment amount as text', () => {
        const html = `
            <meta property="payment:amount" content="19.90">
        `
        const result = parse(html, 'https://example.com')
        expect(result.og?.payment).toStrictEqual({ amount: '19.90' })
    })
})
