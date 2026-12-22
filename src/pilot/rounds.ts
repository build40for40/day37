export type Level = 'explorer' | 'navigator'
export type Round =
  | { kind: 'spot'; groups: number[]; answer: number }
  | { kind: 'hop'; start: number; change: number; answer: number }
  | { kind: 'stamp'; have: number; target: number; answer: number }

export const highest: Record<Level, number> = { explorer: 10, navigator: 20 }
/** One round for each of the chapter's eight badges. */
export const plan = ['spot', 'spot', 'spot', 'hop', 'hop', 'hop', 'stamp', 'stamp'] as const

export function makeRounds(level: Level, random: () => number = Math.random): Round[] {
  const between = (low: number, high: number) => low + Math.floor(random() * (high - low + 1))
  const used = new Set<number>()
  // Avoid the same answer twice in a game of one kind, where there's room to.
  const fresh = <T extends Round>(make: () => T): T => {
    let round = make()
    for (let tries = 0; tries < 20 && used.has(round.answer); tries++) round = make()
    used.add(round.answer)
    return round
  }
  return plan.map((kind, index): Round => {
    if (index === 0 || plan[index - 1] !== kind) used.clear()
    if (kind === 'spot') {
      return fresh(() => {
        const groups = level === 'explorer' ? [between(1, 5)] : [between(2, 5), between(1, 5)]
        return { kind, groups, answer: groups.reduce((sum, n) => sum + n, 0) }
      })
    }
    if (kind === 'hop') {
      return fresh(() => {
        const size = level === 'explorer' ? 1 : between(2, 5)
        const change = random() < 0.5 ? -size : size
        const start = between(Math.max(1, -change), highest[level] - Math.max(0, change))
        return { kind, start, change, answer: start + change }
      })
    }
    return fresh(() => {
      const target = level === 'explorer' ? between(3, 8) : between(11, 16)
      const have = level === 'explorer' ? 0 : target - between(3, 7)
      return { kind, have, target, answer: target - have }
    })
  })
}

const prints = (n: number) => `${n} ${n === 1 ? 'footprint' : 'footprints'}`

export function instruction(round: Round): string {
  if (round.kind === 'spot') {
    return round.groups.length === 1 ? 'Quick, look in the mud! How many footprints?' : 'Two patches of mud. How many footprints altogether?'
  }
  if (round.kind === 'hop') {
    const size = Math.abs(round.change)
    const news = round.change > 0 ? `${size} more ${size === 1 ? 'appears' : 'appear'}` : `the rain washes ${size} away`
    return `Frog counts ${prints(round.start)}. Then ${news}. Hop Frog to the new number.`
  }
  return round.have
    ? `There ${round.have === 1 ? 'is' : 'are'} ${prints(round.have)}. The trail needs ${round.target} to reach the ferns. Stamp the rest.`
    : `Stamp ${prints(round.target)} to reach the ferns.`
}

/** What goes wrong, so a mistake is something to giggle at. */
export function oops(round: Round, value: number): string {
  if (round.kind === 'spot') return 'Splat! Frog landed in a puddle. Look for little groups and try again.'
  if (round.kind === 'stamp') {
    return value > round.answer ? 'Boing! Too many footprints. Rub some out.' : 'Plop! The trail stops short. Stamp some more.'
  }
  if (value > round.answer) return 'Boing! Frog hopped too far. Try a smaller number.'
  return 'Plop! Frog stopped short. Try a bigger number.'
}
