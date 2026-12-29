// @ts-check

import { parse } from './parse.js'

import { describe, it, expect } from 'vitest'

describe('parse', () => {

    it('returns the base url', () => {
        const html = '<html><title>Test</title></html>'
        const url = new URL('http://example.com')
        const result = parse(html, url)
        expect(result.url).toStrictEqual(url)
    })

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
