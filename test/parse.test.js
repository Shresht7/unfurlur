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
            expect(result.url).toStrictEqual(url)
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
        expect(result.url).toStrictEqual(url)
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

})
