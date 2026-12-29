// @ts-check

import { fetchHTML } from './index.js'
import { unfurl } from './index.js'
import { describe, expect, it, vi } from 'vitest'

describe('unfurl', async () => {
    it('unfurls a url and returns metadata', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response('<html><title>Test</title></html>', { status: 200 })
        )

        const result = await unfurl('http://example.com', { fetch: mockFetch })

        expect(result.url).toEqual(new URL('http://example.com'))
        expect(result.title).toBe('Test')
    })

    it('returns the final URL after a redirect', async () => {
        const response = new Response('<html><title>Test</title></html>', { status: 200 })
        Object.defineProperty(response, 'url', { value: 'https://example.com/final' })
        const mockFetch = vi.fn().mockResolvedValue(response)

        const result = await unfurl('https://example.com/final', { fetch: mockFetch })

        expect(result.url).toEqual(new URL('https://example.com/final'))
    })
})
