import { describe, expect, it } from 'vitest'
import { mapWithLimit } from '../../../server/services/concurrency'

describe('mapWithLimit', () => {
  it('keeps the input order and never runs more tasks than the limit', async () => {
    let running = 0
    let peak = 0
    const results = await mapWithLimit([30, 5, 20, 1, 10], 2, async (delay) => {
      running++
      peak = Math.max(peak, running)
      await new Promise(resolve => setTimeout(resolve, delay))
      running--
      return delay * 2
    })

    expect(results).toEqual([60, 10, 40, 2, 20])
    expect(peak).toBe(2)
  })

  it('handles an empty list', async () => {
    await expect(mapWithLimit([], 4, async () => 1)).resolves.toEqual([])
  })
})
