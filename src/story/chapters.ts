import riverbank from '../adventure/dinosaur-art/playset.webp'
import riverbankThumb from './art/dinosaur-thumb.webp'
import cave from './art/cave.webp'
import caveThumb from './art/cave-thumb.webp'
import clay from './art/clay.webp'
import clayThumb from './art/clay-thumb.webp'
import pyramids from './art/pyramids.webp'
import pyramidsThumb from './art/pyramids-thumb.webp'
import star from './art/star.webp'
import starThumb from './art/star-thumb.webp'
import market from './art/market.webp'
import marketThumb from './art/market-thumb.webp'
import zero from './art/zero.webp'
import zeroThumb from './art/zero-thumb.webp'
import elephant from './art/elephant.webp'
import elephantThumb from './art/elephant-thumb.webp'
import press from './art/press.webp'
import pressThumb from './art/press-thumb.webp'
import moon from './art/moon.webp'
import moonThumb from './art/moon-thumb.webp'
import { between, compass, count, pick, s, shuffle, words, type Level, type Random, type Round } from './rounds'

export interface Chapter {
  title: string
  when: string
  hero: 'robot' | 'frog' | 'dragon'
  intro: string
  /** One line of story for each of the eight badges. */
  lines: string[]
  ending: string
  cliff: string
  artwork: { image: string; thumbnail: string; alt: string }
  rounds: (level: Level, random: Random) => Round[]
}

const eight = <T>(make: (index: number) => T) => Array.from({ length: 8 }, (_, index) => make(index))
/** Explorer value or navigator value. */
const by = (level: Level) => <T>(explorer: T, navigator: T) => (level === 'explorer' ? explorer : navigator)

export const chapters: Chapter[] = [
  {
    title: 'Who walked here?', when: '66 million years ago', hero: 'frog',
    intro: 'The ground goes THUD. Frog has found enormous footprints. Who made them?',
    lines: [
      'The tracks are fresh. Water is still trickling into one of them.',
      'The footprints come in pairs. Our visitor walks on four feet.',
      'Between two leaves Frog sees a beak, rather like a parrot’s.',
      'There’s a broad shield behind its head. That shield is called a frill.',
      'A little horn pokes out above its beak.',
      'Another horn rises over the leaves, high above an eye.',
      'Then a third horn! Three horns, a beak and a frill. Who could it be?',
      'It’s a Triceratops! It gives Frog one slow blink and goes back to lunch.',
    ],
    ending: 'Whose hand is that?', cliff: 'Beside the giant print there is a small hand. People came millions of years after the dinosaurs.',
    artwork: { image: riverbank, thumbnail: riverbankThumb, alt: 'A wooden riverbank surrounded by felt ferns.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const groups = two([between(random, 1, 5)], [between(random, 2, 5), between(random, 1, 5)])
          return count(random, two('Quick! How many footprints?', 'How many footprints altogether?'), groups.reduce((a, b) => a + b, 0), { type: 'dice', groups })
        }
        if (i < 6) {
          const size = two(1, between(random, 2, 5))
          const change = random() < 0.5 ? -size : size
          const start = between(random, Math.max(1, -change), two(10, 20) - Math.max(0, change))
          const news = change > 0 ? `${size} more ${size === 1 ? 'appears' : 'appear'}` : `the rain washes ${size} away`
          return { kind: 'hop', ask: `Frog counts ${s(start, 'footprint')}. Then ${news}. Hop Frog to the new number.`, start, max: two(10, 20), answer: start + change }
        }
        const target = two(between(random, 3, 8), between(random, 11, 16))
        const have = two(0, target - between(random, 3, 7))
        const ask = have ? `There are ${have} footprints. The trail needs ${target}. Stamp the rest.` : `Stamp ${target} footprints to reach the ferns.`
        return { kind: 'stamp', ask, have, answer: target - have, cap: two(10, 20), icon: '🐾', verb: 'Stamp' }
      })
    },
  },
  {
    title: 'The cave of hands', when: 'Tens of thousands of years ago', hero: 'robot',
    intro: 'One campfire and a huge dark wall. The painters want every hand up before the fire goes out.',
    lines: [
      'A painter presses a hand to the cool stone.',
      'Paint puffs around the fingers. A hand shape is left behind.',
      'Two hands side by side. A perfect pair.',
      'A little one adds a hand down low.',
      'Somebody chips a sharp stone tool to scrape more colour.',
      'The fire crackles. The hands seem to wave.',
      'The whole family has a place on the wall.',
      'Their hands are still there, saying hello across thousands of years.',
    ],
    ending: 'Out of fingers!', cliff: 'A painter counts sheep on their fingers and runs out. There are more sheep than fingers. Now what?',
    artwork: { image: cave, thumbnail: caveThumb, alt: 'Robot examines ochre handprints in a cave lit by a small fire.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const whole = two(5, 10)
          const up = between(random, 0, whole)
          const hands = two([up], [Math.min(5, up), Math.max(0, up - 5)])
          return count(random, `${s(up, 'finger is', 'fingers are')} up. How many more make ${whole}?`, whole - up, { type: 'hands', up: hands })
        }
        if (i < 6) {
          const n = between(random, 1, two(5, 10))
          return count(random, `Double it! ${n} and ${n} make what?`, n * 2, { type: 'groups', icon: '🖐️', groups: [n, n] })
        }
        const n = between(random, 2, two(9, 19))
        return words(random, `Pair up the ${n} painters. Does everyone get a partner?`, n % 2 ? 'One is left over' : 'Everyone has a partner', [n % 2 ? 'Everyone has a partner' : 'One is left over'], { type: 'groups', icon: '🧍', groups: [n] })
      })
    },
  },
  {
    title: 'The clay that remembered', when: 'About 5,000 years ago', hero: 'dragon',
    intro: 'The goats are coming home. Did all of them make it? Nobody can remember.',
    lines: [
      'Dragon rolls a lump of wet clay.',
      'One mark for one goat. Now the clay can remember.',
      'A reed makes a little wedge shape.',
      'The baker wants to count loaves too.',
      'Rows of marks dry in the hot sun.',
      'Nobody argues now. The clay says how many.',
      'People are writing numbers down.',
      'The town’s memory is safe on a shelf.',
    ],
    ending: 'A mountain?', cliff: 'A trader arrives with a drawing of a mountain that people made.',
    artwork: { image: clay, thumbnail: clayThumb, alt: 'Dragon presses a mark into a clay tablet as goats return to town.' },
    rounds: (level, random) => {
      const two = by(level)
      const top = two(10, 20)
      return eight((i) => {
        if (i < 3) {
          const n = between(random, 3, two(9, 15))
          return { kind: 'stamp', ask: `${n} goats came home. Press one mark for each goat.`, have: 0, answer: n, cap: top, icon: '🔻', verb: 'Press', label: '🐐'.repeat(n) }
        }
        if (i < 6) {
          const a = between(random, 1, top - 2)
          const b = between(random, 1, top - a)
          return i % 2
            ? count(random, `${a} + ${b} = ?`, a + b, { type: 'groups', icon: '🍞', groups: [a, b] })
            : count(random, `There were ${a + b}. ${a} are left. How many went?`, b, { type: 'groups', icon: '🐐', groups: [a + b], gone: b })
        }
        const a = between(random, 1, top - 2)
        const whole = between(random, a + 1, top)
        return count(random, `${a} + ? = ${whole}`, whole - a, { type: 'big', text: `${a} + ▢ = ${whole}` })
      })
    },
  },
  {
    title: 'The mountain we built', when: 'About 4,500 years ago', hero: 'robot',
    intro: 'The next layer of blocks must go up before sunset. The work teams need help.',
    lines: [
      'The team sings and pulls the long rope.',
      'A builder measures with an arm, from elbow to fingertip.',
      'The first block slides into place.',
      'Boats bring more stone along the river.',
      'Row by row, the mountain grows.',
      'The steps climb higher than the palm trees.',
      'Only the very top is left.',
      'The pyramid is finished. It is still standing today.',
    ],
    ending: 'A sail!', cliff: 'From the top, Robot sees the sea, and a little sail going far away.',
    artwork: { image: pyramids, thumbnail: pyramidsThumb, alt: 'Robot arranges stone blocks at a pyramid beside the Nile.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const names = ['Red rope', 'Blue rope', 'Green rope'].slice(0, two(2, 3))
          const lengths = shuffle(random, [3, 5, 8]).slice(0, names.length)
          const longest = i !== 1
          const right = lengths.indexOf(longest ? Math.max(...lengths) : Math.min(...lengths))
          return words(random, `Which rope is ${longest ? 'longest' : 'shortest'}?`, names[right]!, names.filter((_, n) => n !== right), { type: 'bars', names, lengths })
        }
        if (i < 5) {
          const [shape, picture] = pick(random, [['cube', '🎲'], ['sphere', '⚽'], ['cylinder', '🥫'], ['cone', '🍦']] as const)
          return words(random, 'What shape is this?', shape, ['cube', 'sphere', 'cylinder', 'cone'].filter((x) => x !== shape).slice(0, 2), { type: 'big', text: picture })
        }
        const rows = between(random, 2, two(3, 4))
        const per = between(random, 2, two(3, 5))
        return count(random, `${rows} rows with ${per} blocks in each. How many blocks?`, rows * per, { type: 'rows', icon: '🟨', rows, per })
      })
    },
  },
  {
    title: 'The star path', when: 'About 3,000 years ago', hero: 'frog',
    intro: 'People are sailing far across the Pacific to find new islands. The stars are the map. Help the navigator.',
    lines: [
      'The canoe slips out past the reef.',
      'A bright star rises. The navigator knows it well.',
      'The waves bump in a special way. An island is bending them.',
      'Fresh water sloshes in the gourds.',
      'A bird flies home for the evening. Follow it!',
      'A cloud sits still. There may be land under it.',
      'You can smell flowers on the wind.',
      'Land! A tiny green island, right where the stars said.',
    ],
    ending: 'A silk thread', cliff: 'A bird drops a shiny silk thread on the deck. Where did that come from?',
    artwork: { image: star, thumbnail: starThumb, alt: 'Frog follows the stars in a wooden canoe across the Pacific.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const facing = between(random, 0, 3)
          const [turn, move] = pick(random, two([['a quarter turn to the right', 1], ['a quarter turn to the left', 3]] as const, [['a half turn', 2], ['a three quarter turn to the right', 3], ['a quarter turn to the left', 3], ['a quarter turn to the right', 1]] as const))
          return { kind: 'turn', ask: `The canoe points ${compass[facing]}. Make ${turn}, then sail.`, facing, answer: (facing + move) % 4 }
        }
        if (i < 5) {
          const n = between(random, 2, two(5, 8))
          return { kind: 'stamp', ask: `The big gourd holds ${n} cups. Fill it right to the top.`, have: 0, answer: n, cap: 10, icon: '💧', verb: 'Pour' }
        }
        const pairs = between(random, 2, two(5, 10))
        return count(random, `Count the birds in 2s. How many?`, pairs * 2, { type: 'groups', icon: '🐦', groups: Array(pairs).fill(2) }, 2)
      })
    },
  },
  {
    title: 'The market at the end of the road', when: 'About 2,000 years ago', hero: 'dragon',
    intro: 'Camels, spices and ten languages at once. And some very hungry travellers.',
    lines: [
      'Everyone gets the same. Dragon is delighted.',
      'A trader unrolls a river of shining silk.',
      'A camel tries to eat a lantern.',
      'The flatbread is shared and the argument stops.',
      'Coins clink into a pot.',
      'Pepper makes Frog sneeze three times.',
      'Things from far away find new homes.',
      'The stalls close. Everyone goes to bed full.',
    ],
    ending: 'No mangoes', cliff: 'A stallholder sells Frog every single mango and has… what? How do you write that down?',
    artwork: { image: market, thumbnail: marketThumb, alt: 'Dragon inspects a balance scale at a lantern-lit market stall.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const friends = ['Frog', 'Robot', 'Dragon'].slice(0, two(2, between(random, 2, 3)))
          const each = between(random, 2, two(5, 6))
          return { kind: 'share', ask: `Share ${friends.length * each} dates fairly between ${friends.length} friends.`, total: friends.length * each, friends, icon: '🌰', answer: each }
        }
        if (i < 5) {
          const parts = two(2, pick(random, [2, 4]))
          return words(random, 'How much of the flatbread is coloured in?', parts === 2 ? 'a half' : 'a quarter', parts === 2 ? ['a quarter', 'all of it'] : ['a half', 'all of it'], { type: 'pie', parts, shaded: 1 })
        }
        const coin = two(5, pick(random, [2, 5, 10]))
        const n = between(random, 2, two(4, 8))
        if (i < 7) return { kind: 'stamp', ask: `The silk costs ${coin * n}. Pay with ${coin} coins.`, have: 0, answer: n, cap: 10, icon: `${coin}🪙`, verb: 'Pay' }
        return count(random, `Back home: you have ${n} coins worth ${coin}p each. How much money?`, coin * n, { type: 'groups', icon: `${coin}p`, groups: [n] }, coin)
      })
    },
  },
  {
    title: 'The day nothing got a number', when: 'India, the year 628', hero: 'robot',
    intro: 'All the mangoes are gone. How do you write down nothing? Robot’s counter has gone wobbly.',
    lines: [
      'A scholar draws a small round mark in the sand.',
      'Robot’s counter stops wobbling.',
      'Nothing has a name now. Zero!',
      'Zero sits right at the start of the number line.',
      'Ten and nothing more. That little 0 is very busy.',
      'Add zero and nothing changes. Frog tries it twice to be sure.',
      'The idea travels from friend to friend, far and wide.',
      'Every computer today still uses zero. Robot takes a bow.',
    ],
    ending: 'BONG!', cliff: 'A gong sounds. Somewhere, an elephant is telling the time.',
    artwork: { image: zero, thumbnail: zeroThumb, alt: 'Robot studies an empty bowl in a sunlit courtyard.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const n = between(random, 1, two(5, 10))
          const gone = i === 2 ? n : between(random, 1, n)
          return count(random, `${n} mangoes. ${gone} get eaten. How many are left?`, n - gone, { type: 'groups', icon: '🥭', groups: [n], gone })
        }
        if (i < 5) {
          const size = two(between(random, 1, 4), between(random, 3, 12))
          const start = i === 3 ? size : between(random, size, two(10, 20))
          return { kind: 'hop', ask: `Frog is on ${start}. Jump back ${size}.`, start, max: two(10, 20), answer: start - size }
        }
        if (i === 5) {
          const n = between(random, 1, two(10, 20))
          return count(random, `${n} + 0 = ?`, n, { type: 'big', text: `${n} + 0` })
        }
        if (level === 'explorer') {
          const n = between(random, 6, 10)
          return count(random, 'Count the beads on the string.', n, { type: 'groups', icon: '🟠', groups: [5, n - 5] })
        }
        const ones = between(random, 0, 9)
        return count(random, `One ten and ${s(ones, 'one')} make what number?`, 10 + ones, { type: 'groups', icon: '🟠', groups: [10, ones] })
      })
    },
  },
  {
    title: 'The elephant clock', when: 'About 1206', hero: 'frog',
    intro: 'The great elephant clock has stopped, and the feast starts soon.',
    lines: [
      'A cog clicks. The elephant opens one eye.',
      'A metal bird begins to turn.',
      'Water trickles into a hidden bowl.',
      'The bowl sinks slowly. Time is moving again.',
      'A little drummer taps the elephant’s back.',
      'Everything happens in its turn.',
      'The cooks can smell that it’s nearly time.',
      'BONG! The elephant clock works. Let the feast begin!',
    ],
    ending: 'So many invitations', cliff: 'The feast invitations need copying. All of them. By hand.',
    artwork: { image: elephant, thumbnail: elephantThumb, alt: 'Frog looks up at a clock built on a model elephant.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 4) {
          const hour = between(random, 1, 12)
          const half = two(false, i > 1)
          return { kind: 'clock', ask: `Set the clock to ${half ? `half past ${hour}` : `${hour} o’clock`}.`, answer: hour * 2 + Number(half) }
        }
        if (i < 6) {
          const items = i === 4 ? ['Wake up', 'Eat lunch', 'Go to bed'] : two(['Morning', 'Afternoon', 'Night'], ['Monday', 'Tuesday', 'Wednesday', 'Thursday'])
          return { kind: 'order', ask: 'Tap them in order, first to last.', items, shown: shuffle(random, items.map((_, n) => n)), answer: 1 }
        }
        const hour = between(random, 1, 12)
        const half = two(false, random() < 0.5)
        const say = (h: number, past: boolean) => (past ? `half past ${h}` : `${h} o’clock`)
        return words(random, 'What time does the clock say?', say(hour, half), [say((hour % 12) + 1, half), say(((hour + 5) % 12) + 1, !half)], { type: 'clock', hour, half })
      })
    },
  },
  {
    title: 'A thousand pages', when: 'About 1455', hero: 'dragon',
    intro: 'The metal letters have spilled and the pages are coming out muddled.',
    lines: [
      'Dragon picks the letters up off the floor.',
      'Ink goes on. Squish!',
      'The big press creaks down.',
      'One page! Then another just the same.',
      'Pages hang up to dry like washing.',
      'No more copying every word by hand.',
      'More people can have books of their own.',
      'Stories and ideas are zooming all over the place.',
    ],
    ending: 'A person with wings', cliff: 'One page shows a drawing of a person with wings. Could people really fly?',
    artwork: { image: press, thumbnail: pressThumb, alt: 'Dragon watches a wooden printing press lower onto a sheet of paper.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const shapes = two([['circle', '⚪'], ['square', '🟦'], ['triangle', '🔺']], [['circle', '⚪'], ['square', '🟦'], ['triangle', '🔺'], ['rectangle', '▬']]) as [string, string][]
          const [name, picture] = pick(random, shapes)
          return words(random, 'Which shape is on the printing block?', name, shapes.map(([n]) => n).filter((n) => n !== name).slice(0, 2), { type: 'big', text: picture })
        }
        if (i < 5) {
          const rows = between(random, 1, two(1, 2))
          const per = two(between(random, 5, 10), 10)
          return count(random, two('How many letters in the row?', `${s(rows, 'row')} of 10 letters. How many?`), rows * per, { type: 'rows', icon: '🔤', rows, per }, two(1, 10))
        }
        const a = between(random, 1, two(10, 20))
        let b = between(random, 1, two(10, 20))
        if (a === b) b = a === 1 ? 2 : a - 1
        const more = i !== 6
        const first = more ? a > b : a < b
        return words(random, `Which pile has ${more ? 'more' : 'fewer'} pages?`, first ? 'Red pile' : 'Blue pile', [first ? 'Blue pile' : 'Red pile'], { type: 'compare', icon: '📄', counts: [a, b], names: ['Red pile', 'Blue pile'] })
      })
    },
  },
  {
    title: 'Footprints on the Moon', when: '1903 to 1969', hero: 'robot',
    intro: 'First a twelve second hop. Then a journey all the way to the Moon.',
    lines: [
      'The wind tugs at wooden wings.',
      'Twelve seconds in the air! People can fly.',
      'Years go by. Planes get faster. Rockets get bigger.',
      'The countdown begins.',
      'LIFT OFF! Three astronauts are on their way.',
      'The Earth looks like a blue marble.',
      'Two astronauts climb down. One stays circling above.',
      'A footprint in grey dust. The map is nearly whole.',
    ],
    ending: 'The map is whole!', cliff: 'All 80 numbers are home. One square on the map is blank. That one is for your story.',
    artwork: { image: moon, thumbnail: moonThumb, alt: 'Robot leaves tracks on the Moon with Earth in the sky.' },
    rounds: (level, random) => {
      const two = by(level)
      return eight((i) => {
        if (i < 3) {
          const n = between(random, 3, two(10, 20))
          return count(random, `Countdown! ${n}, ${n - 1}, then what?`, n - 2, { type: 'big', text: `${n}  ${n - 1}  ?` })
        }
        if (i < 6) {
          const [heavy, light] = pick(random, [['🪨 rock', '🪶 feather'], ['🚀 rocket', '🧦 sock'], ['🐘 elephant', '🐭 mouse'], ['🛢️ fuel drum', '🥄 spoon']] as const)
          const lighter = i === 4
          return words(random, `Pack the rocket. Which one is ${lighter ? 'lighter' : 'heavier'}?`, lighter ? light : heavy, [lighter ? heavy : light])
        }
        const start = two(i === 6 ? 50 : 70, between(random, 4, 7) * 10)
        return count(random, `Count on in 10s: ${start}, ${start + 10}, then what?`, start + 20, { type: 'big', text: `${start}  ${start + 10}  ?` }, 10)
      })
    },
  },
]
