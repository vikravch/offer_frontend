import { describe, expect, it, vi } from 'vitest'
import { ApiError, createApiClient, resolveApiBaseUrl } from './index'

describe('api client', () => {
  it('normalizes trailing slashes on the base URL', () => {
    expect(resolveApiBaseUrl('http://127.0.0.1:3007/')).toBe('http://127.0.0.1:3007')
    expect(resolveApiBaseUrl('/api/')).toBe('/api')
  })

  it('builds query strings and parses JSON responses', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify([{ id: 'app-001' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const client = createApiClient({
      baseUrl: 'http://127.0.0.1:3007',
      fetch: fetchMock,
    })

    const result = await client.get<Array<{ id: string }>>('/applications', {
      query: { status: 'interview', query: 'design', ignored: undefined },
    })

    expect(result).toEqual([{ id: 'app-001' }])
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3007/applications?status=interview&query=design',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('normalizes structured API error envelopes into ApiError', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: 'NOT_FOUND',
            message: 'Application not found.',
            requestId: 'req_123',
          },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    const client = createApiClient({
      baseUrl: '/api',
      fetch: fetchMock,
    })

    await expect(client.get('/applications/missing')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'NOT_FOUND',
      message: 'Application not found.',
      requestId: 'req_123',
    })
  })

  it('normalizes network failures into ApiError', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new TypeError('Failed to fetch'))

    const client = createApiClient({
      baseUrl: 'http://127.0.0.1:3007',
      fetch: fetchMock,
    })

    await expect(client.get('/applications')).rejects.toBeInstanceOf(ApiError)
  })
})
