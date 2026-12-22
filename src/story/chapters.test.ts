import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../make/random'
import { chapters } from './chapters'
import { oops } from './rounds'

describe('the eighty numbers', () => {
  it('has ten chapters with eight lines each', () => {
    expect(chapters).toHaveLength(10)
    for (const chapter of chapters) expect(chapter.lines).toHaveLength(8)
  })

  it('makes eight solvable rounds for every chapter and level', () => {
    for (const chapter of chapters) {
      for (const level of ['explorer', 'navigator'] as const) {
        for (let seed = 0; seed < 300; seed++) {
          const rounds = chapter.rounds(level, mulberry32(seed))
          expect(rounds).toHaveLength(8)
          for (const round of rounds) {
            const where = `${chapter.title} ${level} seed ${seed}: ${round.ask}`
            expect(Number.isInteger(round.answer) && round.answer >= 0, where).toBe(true)
            expect(round.ask, where).not.toMatch(/undefined|NaN/)
            if (round.kind === 'choose') {
              const values = round.options.map((option) => option.value)
              expect(new Set(values).size, where).toBe(values.length)
              expect(values, where).toContain(round.answer)
              expect(values.every((v) => v >= 0), where).toBe(true)
              expect(new Set(round.options.map((option) => option.label)).size, where).toBe(values.length)
              const v = round.visual
              if (v?.type === 'groups') expect(v.groups.every((n) => n >= 0) && (v.gone ?? 0) <= v.groups[0]!, where).toBe(true)
              if (v?.type === 'hands') expect(v.up.every((n) => n >= 0 && n <= 5), where).toBe(true)
            }
            if (round.kind === 'hop') expect(round.answer <= round.max && round.start >= 0 && round.start <= round.max, where).toBe(true)
            if (round.kind === 'stamp') expect(round.answer >= 1 && round.have + round.answer <= round.cap, where).toBe(true)
            if (round.kind === 'share') expect(round.answer * round.friends.length, where).toBe(round.total)
            if (round.kind === 'clock') expect(round.answer >= 2 && round.answer <= 25, where).toBe(true)
            if (round.kind === 'turn') expect(round.answer, where).toBeLessThan(4)
            expect(oops(round, -1)).toBeTruthy()
          }
        }
      }
    }
  })
})
