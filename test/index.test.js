// @ts-check

import { unfurl } from '../src/index.js'
import { describe, expect, it, vi } from 'vitest'

describe('unfurl', async () => {
    it('unfurls a url and returns metadata', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response('<html><title>Test</title></html>', { status: 200 })
        )

        const result = await unfurl('http://example.com', { fetch: mockFetch })

        expect(result.url).toBe('http://example.com/')
        expect(result.title).toBe('Test')
    })

    it('returns and parses relative metadata against the final URL after a redirect', async () => {
        const response = new Response('<html><link rel="canonical" href="/article"></html>', { status: 200 })
        Object.defineProperty(response, 'url', { value: 'https://example.com/final' })
        const mockFetch = vi.fn().mockResolvedValue(response)

        const result = await unfurl('https://example.com/start', { fetch: mockFetch })

        expect(result.url).toBe('https://example.com/final')
        expect(result.canonicalUrl).toBe('https://example.com/article')
    })
})
