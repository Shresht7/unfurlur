import { describe, expect, it, vi } from 'vitest'
import { fetchHTML, parse } from './index.js'
import { unfurl } from './index.js'

describe('unfurl', async () => {
    it('unfurls a url and returns metadata', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response('<html><title>Test</title></html>', { status: 200 })
        )

        const result = await unfurl('http://example.com', { fetch: mockFetch })

        expect(result.url.toString()).toBe('http://example.com')
        expect(result.title).toBe('Test')
    })
})

describe('parse', () => {
    const html = '<html><title>Test</title></html>'
    const url = new URL('http://example.com')

    it('returns the base url', () => {
        const result = parse(html, url)
        expect(result.url).toBe(url)
    })

    it('returns the title', () => {
        const result = parse(html, url)
        expect(result.title).toBe('Test')
    })
})

describe('fetchHTML', () => {
    it('returns html and url on 200 OK status', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response('<html><title>Test</title></html>', { status: 200 })
        )

        const result = await fetchHTML('http://example.com', { fetch: mockFetch })

        expect(mockFetch).toHaveBeenCalledWith(new URL("http://example.com"))
        expect(result).toEqual({
            html: '<html><title>Test</title></html>',
            url: new URL('http://example.com')
        })
    })

    it('throws on non-2xx status response', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response("Not Found", { status: 404, statusText: "Not Found" })
        )

        await expect(
            fetchHTML('http://example.com', { fetch: mockFetch })
        ).rejects.toThrow("HTTP 404 Not Found")
    })
})
