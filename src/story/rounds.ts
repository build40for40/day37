export type Level = 'explorer' | 'navigator'
export type Random = () => number
export const highest: Record<Level, number> = { explorer: 10, navigator: 20 }

export type Visual =
  | { type: 'groups'; icon: string; groups: number[]; gone?: number }
  | { type: 'dice'; groups: number[] }
  | { type: 'hands'; up: number[] }
  | { type: 'rows'; icon: string; rows: number; per: number }
  | { type: 'compare'; icon: string; counts: [number, number]; names: [string, string] }
  | { type: 'bars'; names: string[]; lengths: number[] }
  | { type: 'pie'; parts: number; shaded: number }
  | { type: 'clock'; hour: number; half: boolean }
  | { type: 'big'; text: string }

export type Option = { value: number; label: string }

/** Every round is solved by one number, so one check covers them all. */
export type Round = { ask: string; answer: number } & (
  | { kind: 'choose'; options: Option[]; visual?: Visual }
  | { kind: 'hop'; start: number; max: number }
  | { kind: 'stamp'; have: number; cap: number; icon: string; verb: string; label?: string }
  | { kind: 'share'; total: number; friends: string[]; icon: string }
  | { kind: 'clock' }
  | { kind: 'turn'; facing: number }
  | { kind: 'order'; items: string[]; shown: number[] }
)

export const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1))
export const pick = <T>(random: Random, list: readonly T[]) => list[between(random, 0, list.length - 1)]!

export function shuffle<T>(random: Random, list: readonly T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = between(random, 0, i)
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

/** Three neighbouring numbers in a random order, with the answer anywhere among them. */
export function near(random: Random, answer: number, step = 1): Option[] {
  const start = answer - step * between(random, 0, Math.min(2, Math.floor(answer / step)))
  return shuffle(random, [0, 1, 2].map((n) => start + n * step)).map((value) => ({ value, label: String(value) }))
}

/** Words to pick from. The first is the right one. */
export function words(random: Random, ask: string, right: string, wrong: string[], visual?: Visual): Round {
  const options = shuffle(random, [right, ...wrong].map((label, value) => ({ value, label })))
  return { kind: 'choose', ask, answer: 0, options, visual }
}

export function count(random: Random, ask: string, answer: number, visual?: Visual, step = 1): Round {
  return { kind: 'choose', ask, answer, options: near(random, answer, step), visual }
}

export const s = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const compass = ['up', 'right', 'down', 'left'] as const

export function oops(round: Round, value: number): string {
  if (round.kind === 'stamp') return value > round.answer ? 'Boing! That’s too many. Take some back.' : 'Plop! Not quite enough yet. Add some more.'
  if (round.kind === 'hop') return value > round.answer ? 'Boing! Frog hopped too far.' : 'Plop! Frog stopped short.'
  if (round.kind === 'share') return 'Dragon says that’s not fair! Give everyone the same, with none left over.'
  if (round.kind === 'clock') return 'The elephant sneezes. Look at the hands again.'
  if (round.kind === 'turn') return 'Splash! The canoe is pointing the wrong way.'
  if (round.kind === 'order') return 'What a muddle! Start again from the first one.'
  return 'Splat! Not that one. Have another look.'
}
