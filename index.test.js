import { describe, expect, it, vi } from 'vitest'
import { fetchHTML } from './index.js'

describe('fetchHTML', () => {
    it('returns html and url on 200 OK status', async () => {
        const mockFetch = vi.fn().mockResolvedValue(
            new Response('<html><title>Test</title></html>', { status: 200 })
        )
        global.fetch = mockFetch // ? Maybe better to pass fetch into the function as an optional parameter?

        const result = await fetchHTML('http://example.com')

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
        global.fetch = mockFetch

        await expect(
            fetchHTML('http://example.com')
        ).rejects.toThrow("HTTP 404 Not Found")
    })
})
