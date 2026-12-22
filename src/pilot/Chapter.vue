<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import HeroOutfit from '../make/HeroOutfit.vue'
import clues from '../adventure/dinosaurClues.json'
import riverbank from '../adventure/dinosaur-art/riverbank.webp'
import ferns from '../adventure/dinosaur-art/ferns.webp'
import triceratops from '../adventure/dinosaur-art/triceratops.webp'
import { highest, instruction, makeRounds, oops, plan, type Level } from './rounds'

const base = import.meta.env.BASE_URL
// The narration clip and line that each badge unlocks.
const story = [1, 2, 5, 6, 7, 8, 9, 10]
const spotCells = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9]]

const level = ref<Level>()
const rounds = ref(makeRounds('explorer'))
const badges = ref(0)
const solved = ref(false)
const stamped = ref(0)
const message = ref('')
const slip = ref(0)
const finished = ref(false)
const heading = ref<HTMLElement>()
const round = computed(() => rounds.value[Math.min(badges.value - (solved.value ? 1 : 0), plan.length - 1)]!)
const numbers = computed(() => Array.from({ length: highest[level.value ?? 'explorer'] + 1 }, (_, n) => n))
const revealed = computed(() => badges.value === plan.length)
const spoken = typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'

let voice: HTMLAudioElement | undefined
function quiet() {
  voice?.pause()
  if (spoken) window.speechSynthesis.cancel()
}
function narrate(clip: number) {
  quiet()
  voice = new Audio(`${base}dinosaur/${clip}.mp3`)
  // The words are on screen too, so a blocked or missing clip loses nothing.
  void voice.play().catch(() => {})
}
function readAloud() {
  quiet()
  const words = new SpeechSynthesisUtterance(instruction(round.value))
  words.lang = 'en-GB'
  words.rate = .85
  window.speechSynthesis.speak(words)
}

/** A low thump, so the ground shakes before anyone reads a word. */
function thud() {
  try {
    const context = new AudioContext()
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.frequency.setValueAtTime(90, context.currentTime)
    tone.frequency.exponentialRampToValueAtTime(35, context.currentTime + .35)
    volume.gain.setValueAtTime(.5, context.currentTime)
    volume.gain.exponentialRampToValueAtTime(.001, context.currentTime + .4)
    tone.connect(volume).connect(context.destination)
    tone.onended = () => void context.close()
    tone.start()
    tone.stop(context.currentTime + .4)
  } catch { /* The shake still shows. */ }
}

function focusHeading() {
  void nextTick(() => heading.value?.focus())
}

function start(chosen: Level) {
  level.value = chosen
  rounds.value = makeRounds(chosen)
  badges.value = 0
  solved.value = false
  finished.value = false
  stamped.value = 0
  message.value = ''
  thud()
  narrate(0)
  focusHeading()
}

function answer(value: number) {
  if (solved.value) return
  if (value !== round.value.answer) {
    message.value = oops(round.value, value)
    slip.value++
    return
  }
  solved.value = true
  badges.value++
  message.value = `Badge ${badges.value} is back on the map!`
  thud()
  narrate(story[badges.value - 1]!)
}

function next() {
  if (badges.value === plan.length) {
    quiet()
    finished.value = true
    thud()
  } else {
    solved.value = false
    stamped.value = 0
    message.value = ''
  }
  focusHeading()
}

onBeforeUnmount(quiet)
</script>

<template>
  <main class="chapter">
    <a :href="base">← The time adventure</a>
    <p class="eyebrow">Chapter 1 · 66 million years ago</p>
    <h1 ref="heading" tabindex="-1">{{ finished ? 'Whose hand is that?' : 'Who walked here?' }}</h1>

    <div :key="badges" class="scene" :class="{ shake: level }" role="img"
      :aria-label="finished ? 'A small hand print beside a giant footprint.' : revealed ? 'A Triceratops steps out of the ferns.' : 'A misty riverbank. Something is hiding behind the ferns.'">
      <img class="fill" :src="riverbank" alt="" />
      <img v-if="!finished && badges" class="beast" :class="{ revealed }" :src="triceratops" alt=""
        :style="revealed ? {} : { transform: `translateX(${90 - badges * 7}%)` }" />
      <img v-if="!finished" class="ferns" :src="ferns" alt="" />
      <div v-if="finished" class="prints" aria-hidden="true"><span class="giant"></span><span class="hand">🖐️</span></div>
    </div>

    <section v-if="!level" class="card">
      <p>The ground goes THUD. Frog has found enormous footprints. Who made them?</p>
      <div class="levels">
        <button type="button" @click="start('explorer')">Explorer<small>numbers to 10</small></button>
        <button type="button" @click="start('navigator')">Navigator<small>numbers to 20</small></button>
      </div>
    </section>

    <section v-else-if="finished" class="card">
      <p>Beside the Triceratops print there is a small hand. People arrived millions of years after the dinosaurs. So who has been here since?</p>
      <p><strong>Next time: the cave of hands.</strong></p>
      <button type="button" @click="start(level)">Play chapter 1 again</button>
    </section>

    <section v-else class="card">
      <div class="ask">
        <HeroOutfit :key="slip" class="frog" :class="{ slipped: slip }" world="jungle" hero="frog" />
        <p>{{ instruction(round) }}</p>
      </div>
      <button v-if="spoken" type="button" class="plain" @click="readAloud">🔊 Read aloud</button>

      <template v-if="round.kind === 'spot'">
        <div class="patches" aria-hidden="true">
          <div v-for="(group, index) in round.groups" :key="index" class="mud">
            <span v-for="cell in 9" :key="cell" :class="{ print: spotCells[group]?.includes(cell) }"></span>
          </div>
        </div>
        <span class="hidden">{{ round.groups.join(' and ') }} footprints</span>
      </template>
      <!-- Only stamped prints show. Empty spaces would give the answer away and hide any extras. -->
      <div v-else-if="round.kind === 'stamp'" class="trail" role="img" :aria-label="`${round.have + stamped} footprints in the trail`">
        <span v-for="space in round.have + stamped" :key="space" class="print" :class="{ new: space > round.have }"></span>
      </div>

      <div v-if="!solved && round.kind === 'stamp'" class="stamps">
        <button type="button" :disabled="round.have + stamped >= highest[level]" @click="stamped++; message = ''; thud()">Stamp 🐾</button>
        <button type="button" class="plain" :disabled="!stamped" @click="stamped--; message = ''">Rub one out</button>
        <button type="button" :disabled="!stamped" @click="answer(stamped)">That’s enough</button>
      </div>
      <!-- The number line stays after a hop, so Frog's landing spot can be seen. -->
      <div v-else-if="round.kind === 'hop' || (round.kind === 'spot' && !solved)" class="numbers" :aria-label="round.kind === 'hop' ? 'Number line' : 'Answers'">
        <button v-for="n in numbers" :key="n" type="button" :disabled="solved"
          :class="{ here: round.kind === 'hop' && n === (solved ? round.answer : round.start) }" @click="answer(n)">{{ n }}</button>
      </div>

      <p class="message" role="status">{{ message }}</p>
      <template v-if="solved">
        <p>{{ clues[story[badges - 1]!] }}</p>
        <button type="button" @click="next">{{ revealed ? 'What’s that by the river?' : 'Follow the trail' }}</button>
      </template>
    </section>

    <section class="map" aria-label="The number map">
      <p><strong>{{ badges }}</strong> of 80 numbers found</p>
      <ol>
        <li v-for="n in 80" :key="n" :class="{ found: n <= badges }">{{ n }}</li>
      </ol>
    </section>
  </main>
</template>

<style scoped>
.chapter { max-width: 40rem; margin: auto; padding: 1rem; color: #202445; color-scheme: light; text-align: center; }
:global(body:has(.chapter)) { background: #f8f3e9; }
a { display: inline-block; color: #563580; font-weight: 700; }
.eyebrow { margin: .6rem 0 0; font-weight: 800; color: #553778; }
h1 { margin: .2rem 0 .7rem; font-size: clamp(2rem, 9vw, 3.5rem); line-height: 1; letter-spacing: -.05em; }
.scene { position: relative; overflow: hidden; height: clamp(11rem, 50vw, 19rem); border-radius: 1rem; background: #9a9c63; }
.scene img { position: absolute; }
.fill { inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 66%; }
.beast { right: 22%; bottom: 12%; width: 66%; height: 82%; object-fit: contain; object-position: bottom; }
.beast.revealed { animation: emerge 2.2s ease-out both; }
.ferns { right: -12%; bottom: 10%; width: 55%; height: 88%; object-fit: contain; object-position: bottom; }
.shake { animation: shake .4s ease-in-out; }
.prints { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 1.5rem; }
.giant { width: 34%; aspect-ratio: 1; background: #573922; }
.hand { font-size: clamp(2.5rem, 12vw, 4rem); filter: sepia(1); animation: appear 1.2s .5s both; }
.card { margin-top: .8rem; padding: 1rem; border: 2px solid #98ba78; border-radius: 1rem; background: #fffdf7; }
.card p { margin: .5rem 0; }
.ask { display: flex; align-items: center; gap: .6rem; text-align: left; font-size: 1.15rem; font-weight: 800; }
.frog { flex: none; width: 4.5rem; }
.slipped { animation: slip .6s ease-in-out; }
button { width: auto; min-height: 3rem; margin: .3rem 0 0; background: #553680; color: white; }
button.plain { background: #fffdf8; color: #553680; border: 1px solid #b9a9cf; }
.levels, .stamps { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
.levels small { display: block; font-weight: 500; }
.patches { display: flex; justify-content: center; gap: .8rem; margin: .7rem 0; }
.mud { display: grid; grid-template-columns: repeat(3, 2.3rem); grid-auto-rows: 2.3rem; gap: .2rem; padding: .6rem; border-radius: 1rem; background: #c9a878; }
.trail { display: grid; grid-template-columns: repeat(5, 2.3rem); grid-auto-rows: 2.3rem; justify-content: center; align-content: start; min-height: 2.3rem; gap: .3rem; margin: .7rem 0; }
.giant, .print { clip-path: polygon(44% 100%, 29% 95%, 23% 81%, 27% 65%, 8% 56%, 2% 40%, 5% 25%, 15% 24%, 34% 42%, 33% 16%, 40% 4%, 51% 1%, 59% 12%, 58% 41%, 77% 24%, 89% 24%, 95% 35%, 88% 52%, 70% 65%, 73% 81%, 65% 95%); }
.print, .trail span.print { background: #573922; }
.trail span.new { background: #2f6b3a; }
.numbers { display: grid; grid-template-columns: repeat(auto-fit, minmax(2.75rem, 1fr)); gap: .3rem; margin-top: .6rem; }
.numbers button { min-width: 0; padding: 0; margin: 0; font-size: 1.2rem; background: #fffdf8; color: #281b38; border: 2px solid #aa93c8; }
.numbers button.here { background: #d9edbe; border-color: #4f8452; opacity: 1; }
.message { min-height: 1.6em; font-weight: 800; color: #38641e; }
.map ol { list-style: none; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 2px; padding: 0; margin: 0; font-size: .7rem; }
.map li { padding: .25rem 0; border-radius: .25rem; background: #ede6da; color: #8a8175; }
.map li.found { background: #553680; color: white; font-weight: 800; }
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes shake { 20% { transform: translateY(6px); } 45% { transform: translateY(-4px); } 70% { transform: translateY(2px); } }
@keyframes slip { 35% { transform: rotate(-35deg) translateY(.6rem); } 70% { transform: rotate(14deg); } }
@keyframes emerge { from { opacity: 0; transform: translateX(80%); } }
@keyframes appear { from { opacity: 0; transform: scale(2); } }
@media (prefers-reduced-motion: reduce) { .shake, .slipped, .beast.revealed, .hand { animation: none; } }
</style>
