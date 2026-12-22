import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../make/random'
import { highest, instruction, makeRounds, oops } from './rounds'

describe('chapter one rounds', () => {
  it('stays in range for both levels', () => {
    for (const level of ['explorer', 'navigator'] as const) {
      for (let seed = 0; seed < 500; seed++) {
        const rounds = makeRounds(level, mulberry32(seed))
        expect(rounds).toHaveLength(8)
        for (const round of rounds) {
          expect(round.answer).toBeGreaterThanOrEqual(0)
          expect(round.answer).toBeLessThanOrEqual(highest[level])
          if (round.kind === 'spot') expect(round.groups.every((n) => n >= 1 && n <= 5)).toBe(true)
          if (round.kind === 'hop') expect(round.start + round.change).toBe(round.answer)
          if (round.kind === 'stamp') expect(round.have + round.answer).toBe(round.target)
        }
      }
    }
  })

  it('talks about footprints when stamping goes wrong', () => {
    const round = { kind: 'stamp', have: 0, target: 4, answer: 4 } as const
    expect(oops(round, 6)).toContain('Rub some out')
    expect(oops(round, 2)).toContain('Stamp some more')
  })

  it('reads properly with one footprint', () => {
    expect(instruction({ kind: 'hop', start: 1, change: 1, answer: 2 })).toBe('Frog counts 1 footprint. Then 1 more appears. Hop Frog to the new number.')
    expect(instruction({ kind: 'stamp', have: 1, target: 6, answer: 5 })).toContain('There is 1 footprint.')
  })
})
