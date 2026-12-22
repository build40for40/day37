<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import HeroOutfit from '../make/HeroOutfit.vue'
import DinosaurTrail from '../adventure/DinosaurTrail.vue'
import cover from './art/cover.webp'
import { chapters } from './chapters'
import { oops, type Level, type Round } from './rounds'
import RoundView from './RoundView.vue'

const base = import.meta.env.BASE_URL
const key = 'day37:story'
const worlds = { frog: 'jungle', robot: 'space', dragon: 'jungle' } as const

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
const questionHeading = ref<HTMLElement>()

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
const passageClip = computed(() => {
  if (finished.value) return 'ending'
  return badges.value ? String(badges.value) : 'intro'
})
const found = (n: number) => {
  const which = Math.floor(n / 8)
  return done.value.includes(which) || (current.value === which && n % 8 < badges.value)
}
const total = computed(() => Array.from({ length: 80 }, (_, n) => n).filter(found).length)
const next = computed(() => chapters.findIndex((_, n) => !done.value.includes(n)))
const spoken = typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'

const storyPlaying = ref(false)
let storyAudio: HTMLAudioElement | undefined

function quiet() {
  const previous = storyAudio
  storyAudio = undefined
  storyPlaying.value = false
  previous?.pause()
  if (spoken) window.speechSynthesis.cancel()
}

function readQuestion() {
  if (!spoken || !prompt.value) return
  quiet()
  const words = new SpeechSynthesisUtterance(prompt.value)
  words.lang = 'en-GB'
  words.rate = .9
  window.speechSynthesis.speak(words)
}

function playPassage() {
  if (current.value === undefined) return

  quiet()
  const audio = new Audio(`${base}story-voice/${current.value + 1}/${passageClip.value}.mp3`)
  storyAudio = audio
  storyPlaying.value = true
  const finish = () => {
    if (storyAudio !== audio) return
    storyAudio = undefined
    storyPlaying.value = false
  }
  audio.onended = finish
  audio.onerror = finish
  void audio.play().catch(finish)
}

function toggleStory() {
  if (storyPlaying.value) quiet()
  else playPassage()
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
  playPassage()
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
  playPassage()
}
function onward() {
  if (index.value === 7) {
    finished.value = true
    if (!done.value.includes(current.value!)) done.value.push(current.value!)
    save()
    playPassage()
    focusHeading()
    return
  }
  quiet()
  index.value++
  stamps.value = 0
  solved.value = false
  message.value = ''
  void nextTick(() => questionHeading.value?.focus())
}
function startAgain() {
  done.value = []
  save()
}

onBeforeUnmount(quiet)
</script>

<template>
  <main class="story">
    <button v-if="chapter" type="button" class="plain back" @click="home">← All chapters</button>
    <header class="story-heading">
      <p class="eyebrow">{{ chapter ? `Chapter ${current! + 1} · ${chapter.when}` : 'Day 37 · Made for 5-year-olds' }}</p>
      <h1 ref="heading" tabindex="-1">{{ chapter ? (finished ? chapter.ending : chapter.title) : 'The History of the World in 80 Numbers' }}</h1>
    </header>

    <template v-if="!chapter">
      <img class="cover-art" :src="cover" alt="Robot, Frog and Dragon set out together to follow a trail of footprints." fetchpriority="high" />
      <p>A gust has blown the numbers off the world’s memory map. Help Robot, Frog and Dragon bring all 80 home.</p>
      <div class="levels" role="group" aria-label="Level">
        <button type="button" :class="{ plain: level !== 'explorer' }" :aria-pressed="level === 'explorer'" @click="choose('explorer')">Explorer<small>numbers to 10</small></button>
        <button type="button" :class="{ plain: level !== 'navigator' }" :aria-pressed="level === 'navigator'" @click="choose('navigator')">Navigator<small>numbers to 20</small></button>
      </div>
      <button v-if="next >= 0" type="button" class="go" @click="open(next)">{{ done.length ? 'Carry on' : 'Start' }}: chapter {{ next + 1 }}</button>
      <p v-else><strong>The map is whole!</strong></p>
      <ol class="chapters" aria-label="Story chapters">
        <li v-for="(item, n) in chapters" :key="item.title">
          <button type="button" class="plain" @click="open(n)">
            <img :src="item.artwork.thumbnail" alt="" loading="lazy" decoding="async" />
            <span>{{ n + 1 }}. {{ item.title }}<small>{{ item.when }}{{ done.includes(n) ? ' · found ✓' : '' }}</small></span>
          </button>
        </li>
      </ol>
    </template>

    <template v-else>
      <img v-if="current !== 0" class="scene-art" :src="chapter.artwork.image" :alt="chapter.artwork.alt" />

      <div class="chapter-progress">
        <span>{{ badges }} of 8 numbers found</span>
        <span class="progress-markers" aria-hidden="true">
          <i v-for="n in 8" :key="n" :class="{ collected: n <= badges }"></i>
        </span>
      </div>

      <section class="card">
        <div class="ask">
          <HeroOutfit :world="worlds[chapter.hero]" :hero="chapter.hero" class="hero" />
          <p ref="questionHeading" tabindex="-1">{{ prompt }}</p>
        </div>
        <div class="listen">
          <button type="button" class="plain" @click="toggleStory">{{ storyPlaying ? 'Stop story' : 'Hear the story' }}</button>
          <button v-if="spoken && !finished && !solved" type="button" class="plain" @click="readQuestion">Read the question</button>
        </div>

        <p v-if="index === 0 && !solved" class="intro">{{ chapter.intro }}</p>
        <DinosaurTrail v-if="current === 0" :key="`${play}:${index}`" :groups="footprintGroups" :locked="solved" :reveal="dinosaurRevealed" />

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
    <footer v-if="!chapter">
      <a :href="`${base}?maker=1`">Make your own maths game ↗</a>
    </footer>
  </main>
</template>

<style scoped>
.story { max-width: 44rem; margin: auto; padding: 1rem; color: #25203c; color-scheme: light; text-align: center; }
:global(body:has(.story)) { background: #f8f3e9; }
button { width: auto; min-height: 3rem; margin: .3rem 0 0; background: #553680; color: white; }
button.plain { background: #fffdf8; color: #553680; border: 1px solid #cdbbdb; }
.back { display: block; margin: 0 0 .7rem; }
.go { margin-inline: .25rem; }
small { display: block; font-weight: 500; font-size: .8rem; color: #56456b; }
.eyebrow { margin: 0; font-weight: 800; color: #553778; }
h1 { margin: .28rem 0 .85rem; font-size: clamp(1.9rem, 8vw, 3.3rem); line-height: 1.03; letter-spacing: -.055em; text-wrap: balance; }
.cover-art, .scene-art {
  display: block;
  width: 100%;
  object-fit: cover;
  border: 1px solid #c5ad89;
  border-radius: 1.1rem;
  background: #ede1ce;
}
.cover-art { height: clamp(9rem, 48vw, 18rem); object-position: 50% 62%; }
.scene-art { aspect-ratio: 16 / 9; max-height: 22rem; }
.levels { display: flex; justify-content: center; flex-wrap: wrap; gap: .5rem; margin-bottom: .35rem; }
.levels button { flex: 0 1 8rem; }
.levels button:not(.plain) small { color: #f7ecff; }

.chapters { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: .55rem; }
.chapters button {
  display: grid;
  grid-template-columns: 4.75rem minmax(0, 1fr);
  align-items: center;
  gap: .7rem;
  width: 100%;
  height: 100%;
  padding: .45rem .6rem;
  margin: 0;
  text-align: left;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.chapters img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: .45rem; background: #efdfc9; }
.chapters small { margin-top: .2rem; }
.chapter-progress {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: .25rem .7rem;
  padding: .55rem .15rem;
  color: #553778;
  font-size: .85rem;
  font-weight: 750;
}
.progress-markers { display: flex; gap: .25rem; }
.progress-markers i { display: block; width: .66rem; height: .66rem; border: 1.5px solid currentColor; border-radius: 50%; }
.progress-markers .collected { background: #553778; }
.card { padding: clamp(.75rem, 4vw, 1.15rem); border: 2px solid #d1bde1; border-radius: 1rem; background: #fffdf7; }
.ask { display: flex; align-items: center; gap: .6rem; text-align: left; font-size: clamp(1.05rem, 4vw, 1.2rem); font-weight: 800; }
.hero { flex: none; width: clamp(3rem, 12vw, 4.5rem); }
.listen { display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem; }
.intro { color: #5c4575; }
.message { min-height: 1.6em; font-weight: 800; color: #38641e; }
.map ol { list-style: none; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 2px; padding: 0; font-size: .7rem; }
.map li { padding: .25rem 0; border-radius: .25rem; background: #ede6da; color: #6f675c; }
.map li.found { background: #553680; color: white; font-weight: 800; }
footer a { display: inline-flex; min-height: 3rem; align-items: center; color: #563580; font-weight: 700; }
button:focus-visible, .story a:focus-visible { outline: 3px solid #7750a4; outline-offset: 2px; }
</style>
