import { fetchHTML } from '../src/helpers.js'
import { vi, describe, it, expect } from 'vitest'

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

    it('returns the final response URL as a URL object', async () => {
        const response = new Response('hello', { status: 200 })
        Object.defineProperty(response, 'url', { value: 'https://example.com/final' })
        const mockFetch = vi.fn().mockResolvedValue(response)

        const result = await fetchHTML(new URL('http://example.com'), { fetch: mockFetch })

        expect(result).toEqual({ html: 'hello', url: new URL('https://example.com/final') })
    })
})
