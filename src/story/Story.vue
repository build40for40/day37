<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import HeroOutfit from '../make/HeroOutfit.vue'
import DinosaurTrail from '../adventure/DinosaurTrail.vue'
import atlas from '../adventure/mystery-reveals.webp'
import { chapters } from './chapters'
import { oops, type Level, type Round } from './rounds'
import RoundView from './RoundView.vue'

const base = import.meta.env.BASE_URL
const key = 'day37:story'
const worlds = { frog: 'jungle', robot: 'space', dragon: 'sea' } as const
// Narration recorded for the first chapter. Later chapters are read by the device.
const clips = [1, 2, 5, 6, 7, 8, 9, 10]
// Chapters that reuse a picture from the old adventure's reveal sheet.
const pictures: Record<number, number> = { 1: 0, 2: 1, 3: 2, 8: 3, 9: 6 }

function load(): { level: Level; done: number[] } {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    const done = Array.isArray(saved?.done) ? saved.done.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < chapters.length) : []
    return { level: saved?.level === 'navigator' ? 'navigator' : 'explorer', done }
  } catch {
    return { level: 'explorer', done: [] }
  }
}
const saved = load()
const level = ref<Level>(saved.level)
const done = ref<number[]>(saved.done)
function save() {
  try { localStorage.setItem(key, JSON.stringify({ level: level.value, done: done.value })) } catch { /* Play still works. */ }
}

const current = ref<number>()
const rounds = ref<Round[]>([])
const index = ref(0)
const solved = ref(false)
const stamps = ref(0)
const finished = ref(false)
const message = ref('')
const play = ref(0)
const heading = ref<HTMLElement>()

const chapter = computed(() => (current.value === undefined ? undefined : chapters[current.value]))
const round = computed(() => rounds.value[index.value])
const footprintGroups = computed(() => {
  const task = round.value
  if (task?.kind === 'choose' && task.visual?.type === 'dice') return task.visual.groups
  if (task?.kind === 'stamp') return [task.have + stamps.value]
  return []
})
const badges = computed(() => (finished.value ? 8 : index.value + Number(solved.value)))
const dinosaurRevealed = computed(() => current.value === 0 && badges.value === 8)
const prompt = computed(() => {
  if (finished.value) return chapter.value?.cliff
  if (dinosaurRevealed.value) return 'You found a Triceratops!'
  return round.value?.ask
})
const found = (n: number) => {
  const which = Math.floor(n / 8)
  return done.value.includes(which) || (current.value === which && n % 8 < badges.value)
}
const total = computed(() => Array.from({ length: 80 }, (_, n) => n).filter(found).length)
const next = computed(() => chapters.findIndex((_, n) => !done.value.includes(n)))
const spoken = typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'

let audio: HTMLAudioElement | undefined
function quiet() {
  audio?.pause()
  if (spoken) window.speechSynthesis.cancel()
}
function say(text: string) {
  quiet()
  if (!spoken) return
  const words = new SpeechSynthesisUtterance(text)
  words.lang = 'en-GB'
  words.rate = .85
  window.speechSynthesis.speak(words)
}
function narrate(badge: number) {
  if (current.value !== 0) return say(chapter.value!.lines[badge]!)
  quiet()
  audio = new Audio(`${base}dinosaur/${badge < 0 ? 0 : clips[badge]}.mp3`)
  // The words are on screen too, so a blocked clip loses nothing.
  void audio.play().catch(() => {})
}

function focusHeading() {
  void nextTick(() => heading.value?.focus())
}
function open(which: number) {
  current.value = which
  rounds.value = chapters[which]!.rounds(level.value, Math.random)
  index.value = 0
  stamps.value = 0
  solved.value = false
  finished.value = false
  message.value = ''
  play.value++
  if (which === 0) narrate(-1)
  else say(chapters[which]!.intro)
  focusHeading()
}
function home() {
  quiet()
  current.value = undefined
  finished.value = false
  focusHeading()
}
function choose(chosen: Level) {
  level.value = chosen
  save()
}
function answer(value: number) {
  if (solved.value || !round.value) return
  if (value !== round.value.answer) {
    message.value = oops(round.value, value)
    return
  }
  solved.value = true
  message.value = `Number ${current.value! * 8 + index.value + 1} is back on the map!`
  narrate(index.value)
}
function onward() {
  if (index.value === 7) {
    finished.value = true
    if (!done.value.includes(current.value!)) done.value.push(current.value!)
    save()
    say(chapter.value!.cliff)
  } else {
    quiet()
    index.value++
    stamps.value = 0
    solved.value = false
    message.value = ''
  }
  focusHeading()
}
function startAgain() {
  done.value = []
  save()
}

onBeforeUnmount(quiet)
</script>

<template>
  <main class="story">
    <nav v-if="!chapter">
      <a :href="`${base}?maker=1`">Make my own game ↗</a>
      <a :href="`${base}?adventure=1`">The first adventure</a>
    </nav>
    <button v-else type="button" class="plain" @click="home">← All chapters</button>
    <p class="eyebrow">{{ chapter ? `Chapter ${current! + 1} · ${chapter.when}` : 'Day 37 · Made for 5-year-olds' }}</p>
    <h1 ref="heading" tabindex="-1">{{ chapter ? (finished ? chapter.ending : chapter.title) : 'The History of the World in 80 Numbers' }}</h1>

    <template v-if="!chapter">
      <p>A gust has blown the numbers off the world’s memory map. Help Robot, Frog and Dragon bring all 80 home.</p>
      <div class="levels" role="group" aria-label="Level">
        <button type="button" :class="{ plain: level !== 'explorer' }" :aria-pressed="level === 'explorer'" @click="choose('explorer')">Explorer<small>numbers to 10</small></button>
        <button type="button" :class="{ plain: level !== 'navigator' }" :aria-pressed="level === 'navigator'" @click="choose('navigator')">Navigator<small>numbers to 20</small></button>
      </div>
      <button v-if="next >= 0" type="button" class="go" @click="open(next)">{{ done.length ? 'Carry on' : 'Start' }}: chapter {{ next + 1 }}</button>
      <p v-else><strong>The map is whole!</strong></p>
      <ol class="chapters">
        <li v-for="(item, n) in chapters" :key="item.title">
          <button type="button" class="plain" @click="open(n)">
            <span aria-hidden="true">{{ item.look.prize }}</span>
            <span>{{ n + 1 }}. {{ item.title }}<small>{{ item.when }}{{ done.includes(n) ? ' · found ✓' : '' }}</small></span>
          </button>
        </li>
      </ol>
    </template>

    <template v-else>
      <div v-if="current !== 0" :key="`${play}:${badges}`" class="scene" :class="{ shake: badges }" role="img" :aria-label="`${chapter.place}. ${badges} of 8 numbers found.`"
        :style="{ background: `linear-gradient(${chapter.look.sky} 58%, ${chapter.look.ground} 58%)` }">
        <span class="props">{{ chapter.look.props }}</span>
        <span v-if="badges === 8 && pictures[current!] !== undefined" class="picture"
          :style="{ backgroundImage: `url('${atlas}')`, backgroundPosition: `${(pictures[current!]! % 4) * 100 / 3}% ${Math.floor(pictures[current!]! / 4) * 100}%` }"></span>
        <span v-else class="prize" :style="{ opacity: .15 + badges * .1, fontSize: `${2.5 + badges * .4}rem` }">{{ chapter.look.prize }}</span>
        <span class="collected">{{ '●'.repeat(badges) }}{{ '○'.repeat(8 - badges) }}</span>
      </div>

      <section class="card">
        <div class="ask">
          <HeroOutfit :world="worlds[chapter.hero]" :hero="chapter.hero" class="hero" />
          <p>{{ prompt }}</p>
        </div>
        <button v-if="spoken" type="button" class="plain" @click="prompt && say(prompt)">🔊 Read aloud</button>

        <p v-if="index === 0 && !solved" class="intro">{{ chapter.intro }}</p>
        <template v-if="current === 0">
          <p class="trail-progress" :aria-label="`${badges} of 8 numbers found in this chapter`">
            <span aria-hidden="true">{{ '●'.repeat(badges) }}{{ '○'.repeat(8 - badges) }}</span>
          </p>
          <DinosaurTrail :key="`${play}:${index}`" :groups="footprintGroups" :locked="solved" :reveal="dinosaurRevealed" />
        </template>

        <template v-if="finished">
          <button v-if="current! < chapters.length - 1" type="button" class="go" @click="open(current! + 1)">Next chapter</button>
          <button type="button" class="plain go" @click="home">All chapters</button>
        </template>
        <template v-else>
          <RoundView :key="`${play}:${index}`" :round="round!" :solved="solved" :footprint-board="current === 0"
            @answer="answer" @change="message = ''" @stamp="stamps = $event" />
          <p class="message" role="status">{{ message }}</p>
          <template v-if="solved">
            <p>{{ chapter.lines[index] }}</p>
            <button type="button" class="go" @click="onward">{{ index === 7 ? 'What happens next?' : 'Carry on' }}</button>
          </template>
        </template>
      </section>
    </template>

    <section class="map" aria-label="The number map">
      <p><strong>{{ total }}</strong> of 80 numbers found</p>
      <ol><li v-for="n in 80" :key="n" :class="{ found: found(n - 1) }">{{ n }}</li></ol>
      <button v-if="!chapter && done.length" type="button" class="plain" @click="startAgain">Start the story again</button>
    </section>
  </main>
</template>

<style scoped>
.story { max-width: 40rem; margin: auto; padding: 1rem; color: #202445; color-scheme: light; text-align: center; }
:global(body:has(.story)) { background: #f8f3e9; }
a { display: inline-block; color: #563580; font-weight: 700; }
nav { display: flex; flex-wrap: wrap; justify-content: center; gap: .3rem 1.2rem; }
button { width: auto; min-height: 3rem; margin: .3rem 0 0; background: #553680; color: white; }
button.plain { background: #fffdf8; color: #553680; border: 1px solid #b9a9cf; }
.go { margin-inline: .25rem; }
small { display: block; font-weight: 500; font-size: .8rem; }
.eyebrow { margin: .6rem 0 0; font-weight: 800; color: #553778; }
h1 { margin: .2rem 0 .7rem; font-size: clamp(1.8rem, 8vw, 3.2rem); line-height: 1; letter-spacing: -.05em; text-wrap: balance; }
.levels { display: flex; justify-content: center; gap: .6rem; margin-bottom: .6rem; }
.chapters { list-style: none; padding: 0; display: grid; gap: .4rem; }
.chapters button { display: flex; align-items: center; gap: .8rem; width: 100%; text-align: left; margin: 0; }
.chapters button > span:first-child { font-size: 1.8rem; }
.scene { position: relative; overflow: hidden; height: clamp(10rem, 40vw, 18rem); border-radius: 1rem; }
.props { position: absolute; inset: auto 0 8%; font-size: 2.6rem; letter-spacing: 2rem; white-space: nowrap; }
.prize { position: absolute; inset: 14% 0 auto; line-height: 1.2; }
.picture { position: absolute; left: 50%; top: 4%; height: 80%; aspect-ratio: 1; translate: -50% 0; background-size: 400% 200%; animation: arrive 1.4s ease-out both; }
.collected { position: absolute; inset: .3rem .6rem auto auto; padding: 0 .4rem; border-radius: 1rem; background: #fffdf7; color: #553680; letter-spacing: .1em; }
.trail-progress { margin: .55rem 0 0; color: #553680; letter-spacing: .15em; }
.shake { animation: shake .4s ease-in-out; }
.card { margin-top: .8rem; padding: 1rem; border: 2px solid #98ba78; border-radius: 1rem; background: #fffdf7; }
.ask { display: flex; align-items: center; gap: .6rem; text-align: left; font-size: 1.15rem; font-weight: 800; }
.hero { flex: none; width: 4.5rem; }
.intro { color: #5c4575; }
.message { min-height: 1.6em; font-weight: 800; color: #38641e; }
.map ol { list-style: none; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 2px; padding: 0; font-size: .7rem; }
.map li { padding: .25rem 0; border-radius: .25rem; background: #ede6da; color: #6f675c; }
.map li.found { background: #553680; color: white; font-weight: 800; }
@keyframes shake { 30% { transform: translateY(5px); } 65% { transform: translateY(-3px); } }
@keyframes arrive { from { opacity: 0; transform: translateY(30%) scale(.6); } }
@media (prefers-reduced-motion: reduce) { .shake, .picture { animation: none; } }
</style>
