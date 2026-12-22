<script setup lang="ts">
import { computed, ref } from 'vue'
import { compass, type Round } from './rounds'

const props = defineProps<{ round: Round; solved: boolean; footprintBoard?: boolean }>()
const emit = defineEmits<{ answer: [value: number]; change: []; stamp: [count: number] }>()

// A new round gets a new component, so none of this needs resetting.
const tapped = ref(0)
const dealt = ref(props.round.kind === 'share' ? props.round.friends.map(() => 0) : [])
const hour = ref(12)
const half = ref(false)
const facing = ref(props.round.kind === 'turn' ? props.round.facing : 0)
const turned = ref(props.round.kind === 'turn' ? props.round.facing * 90 : 0)
const order = ref<number[]>([])

const left = computed(() => (props.round.kind === 'share' ? props.round.total - dealt.value.reduce((a, b) => a + b, 0) : 0))
const spots = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9]]
const clock = computed(() => {
  if (props.round.kind === 'choose' && props.round.visual?.type === 'clock') return props.round.visual
  return { hour: hour.value, half: half.value }
})
const showClock = computed(() => props.round.kind === 'clock' || (props.round.kind === 'choose' && props.round.visual?.type === 'clock'))

function changed(step: () => void) {
  step()
  emit('change')
}
function stamp(delta: number) {
  changed(() => { tapped.value += delta })
  emit('stamp', tapped.value)
}
function turn(quarters: number) {
  changed(() => {
    facing.value = (facing.value + quarters + 4) % 4
    turned.value += quarters * 90
  })
}
function place(item: number) {
  if (order.value.includes(item) || props.round.kind !== 'order') return
  changed(() => order.value.push(item))
  if (order.value.length === props.round.items.length) {
    const right = order.value.every((value, index) => value === index)
    emit('answer', right ? 1 : 0)
    if (!right) order.value = []
  }
}
function fair() {
  const same = left.value === 0 && dealt.value.every((n) => n === dealt.value[0])
  emit('answer', same ? dealt.value[0]! : -1)
}
</script>

<template>
  <div class="round">
    <template v-if="round.kind === 'choose' && round.visual">
      <div v-if="round.visual.type === 'dice' && !footprintBoard" class="row" role="img" :aria-label="`${round.visual.groups.join(' and ')} footprints`">
        <div v-for="(group, g) in round.visual.groups" :key="g" class="dice">
          <span v-for="cell in 9" :key="cell">{{ spots[group]?.includes(cell) ? '🐾' : '' }}</span>
        </div>
      </div>
      <div v-else-if="round.visual.type === 'groups'" class="row">
        <div v-for="(group, g) in round.visual.groups" :key="g" class="pile">
          <span v-for="n in group" :key="n" :class="{ gone: n > group - (round.visual.gone ?? 0) }">{{ round.visual.icon }}</span>
          <em v-if="!group">none</em>
        </div>
      </div>
      <div v-else-if="round.visual.type === 'hands'" class="row" role="img" :aria-label="`${round.visual.up.join(' and ')} fingers up`">
        <div v-for="(up, h) in round.visual.up" :key="h" class="hand">
          <span v-for="finger in 5" :key="finger" :class="{ up: finger <= up }"></span>
        </div>
      </div>
      <div v-else-if="round.visual.type === 'rows'" class="stack">
        <div v-for="row in round.visual.rows" :key="row" class="line"><span v-for="n in round.visual.per" :key="n">{{ round.visual.icon }}</span></div>
      </div>
      <div v-else-if="round.visual.type === 'compare'" class="stack">
        <div v-for="(n, side) in round.visual.counts" :key="side"><strong>{{ round.visual.names[side] }}</strong>
          <div class="pile"><span v-for="i in n" :key="i">{{ round.visual.icon }}</span></div></div>
      </div>
      <div v-else-if="round.visual.type === 'bars'" class="stack">
        <div v-for="(length, n) in round.visual.lengths" :key="n" class="rope">
          <strong>{{ round.visual.names[n] }}</strong><span :style="{ width: `${length * 10}%` }"></span>
        </div>
      </div>
      <div v-else-if="round.visual.type === 'pie'" class="pie" :class="`of-${round.visual.parts}`" role="img" aria-label="A round flatbread with one part coloured in"></div>
      <p v-else-if="round.visual.type === 'big'" class="big">{{ round.visual.text }}</p>
    </template>

    <svg v-if="showClock" class="clock" viewBox="0 0 100 100" role="img" :aria-label="round.kind === 'clock' ? `Your clock says ${half ? 'half past ' : ''}${hour}${half ? '' : ' o’clock'}` : 'A clock face'">
      <circle cx="50" cy="50" r="47" />
      <text v-for="n in 12" :key="n" :x="50 + 37 * Math.sin(n * Math.PI / 6)" :y="54 - 37 * Math.cos(n * Math.PI / 6)">{{ n }}</text>
      <line class="short" x1="50" y1="50" x2="50" y2="28" :transform="`rotate(${clock.hour * 30 + (clock.half ? 15 : 0)} 50 50)`" />
      <line x1="50" y1="50" x2="50" y2="19" :transform="`rotate(${clock.half ? 180 : 0} 50 50)`" />
    </svg>

    <template v-if="round.kind === 'choose'">
      <div class="options">
        <button v-for="option in round.options" :key="option.value" type="button" :disabled="solved"
          :class="{ right: solved && option.value === round.answer }" @click="emit('answer', option.value)">{{ option.label }}</button>
      </div>
    </template>

    <div v-else-if="round.kind === 'hop'" class="numbers" aria-label="Number line">
      <button v-for="n in round.max + 1" :key="n" type="button" :disabled="solved"
        :class="{ right: n - 1 === (solved ? round.answer : round.start) }" @click="emit('answer', n - 1)">{{ n - 1 }}</button>
    </div>

    <template v-else-if="round.kind === 'stamp'">
      <p v-if="round.label" class="pile">{{ round.label }}</p>
      <div v-if="!footprintBoard" class="made" role="img" :aria-label="`${round.have + tapped} so far`">
        <span v-for="n in round.have + tapped" :key="n" :class="{ fresh: n > round.have }">{{ round.icon }}</span>
      </div>
      <div v-if="!solved" class="buttons">
        <button type="button" :disabled="round.have + tapped >= round.cap" @click="stamp(1)">{{ round.verb }}</button>
        <button type="button" class="plain" :disabled="!tapped" @click="stamp(-1)">Take one back</button>
        <button type="button" :disabled="!tapped" @click="emit('answer', tapped)">That’s enough</button>
      </div>
    </template>

    <template v-else-if="round.kind === 'share'">
      <p class="pile" role="img" :aria-label="`${left} left to share`"><span v-for="n in left" :key="n">{{ round.icon }}</span><em v-if="!left">All shared out</em></p>
      <div class="friends">
        <div v-for="(friend, f) in round.friends" :key="friend">
          <strong>{{ friend }}</strong>
          <p class="pile"><span v-for="n in dealt[f]" :key="n">{{ round.icon }}</span></p>
          <button v-if="!solved" type="button" :disabled="!left" :aria-label="`Give ${friend} one`" @click="changed(() => dealt[f]!++)">Give</button>
          <button v-if="!solved" type="button" class="plain" :disabled="!dealt[f]" :aria-label="`Take one from ${friend}`" @click="changed(() => dealt[f]!--)">Take</button>
        </div>
      </div>
      <button v-if="!solved" type="button" @click="fair">Is it fair?</button>
    </template>

    <div v-else-if="round.kind === 'clock' && !solved" class="buttons">
      <button type="button" class="plain" @click="changed(() => (hour = hour === 1 ? 12 : hour - 1))">Hour back</button>
      <button type="button" class="plain" @click="changed(() => (hour = (hour % 12) + 1))">Hour on</button>
      <button type="button" class="plain" :aria-pressed="half" @click="changed(() => (half = !half))">{{ half ? 'Make it o’clock' : 'Make it half past' }}</button>
      <button type="button" @click="emit('answer', hour * 2 + Number(half))">Ring the gong</button>
    </div>

    <template v-else-if="round.kind === 'turn'">
      <div class="sea" role="img" :aria-label="`The canoe points ${compass[facing]}`">
        <span v-for="side in compass" :key="side" :class="side">{{ side }}</span>
        <b :style="{ transform: `rotate(${turned}deg)` }">⬆️<i>🛶</i></b>
      </div>
      <div v-if="!solved" class="buttons">
        <button type="button" class="plain" @click="turn(-1)">↺ Quarter left</button>
        <button type="button" class="plain" @click="turn(1)">Quarter right ↻</button>
        <button type="button" @click="emit('answer', facing)">Sail!</button>
      </div>
    </template>

    <template v-else-if="round.kind === 'order'">
      <ol class="placed"><li v-for="item in order" :key="item">{{ round.items[item] }}</li></ol>
      <div class="buttons">
        <button v-for="item in round.shown" :key="item" type="button" class="plain" :disabled="solved || order.includes(item)" @click="place(item)">{{ round.items[item] }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.round { margin-top: .5rem; }
button { width: auto; min-height: 3rem; margin: 0; background: #553680; color: white; }
button.plain { background: #fffdf8; color: #553680; border: 1px solid #b9a9cf; }
.buttons, .options, .row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: .5rem; margin: .6rem 0; }
.options button { flex: 1 1 5.5rem; background: #fffdf8; color: #281b38; border: 2px solid #aa93c8; font-size: 1.15rem; }
.numbers { display: grid; grid-template-columns: repeat(auto-fit, minmax(2.75rem, 1fr)); gap: .3rem; }
.numbers button { min-width: 0; padding: 0; background: #fffdf8; color: #281b38; border: 2px solid #aa93c8; font-size: 1.2rem; }
.options button.right, .numbers button.right { opacity: 1; background: #d9edbe; border-color: #4f8452; }
.dice { display: grid; grid-template-columns: repeat(3, 2.2rem); grid-auto-rows: 2.2rem; padding: .5rem; border-radius: 1rem; background: #e4d2b0; font-size: 1.5rem; }
.pile { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: .15rem; max-width: 13rem; min-height: 2rem; margin: .3rem auto; font-size: 1.5rem; }
.row .pile { margin: 0; padding: .3rem .5rem; border: 2px dashed #c8ba9f; border-radius: .8rem; }
.gone { opacity: .25; text-decoration: line-through; }
.hand { display: flex; align-items: flex-end; gap: .2rem; padding: .5rem; border-radius: .5rem .5rem 1.5rem 1.5rem; background: #f0d9c4; height: 5.5rem; }
.hand span { width: 1.1rem; height: 1.4rem; border-radius: 1rem; background: #c7a68a; }
.hand span.up { height: 4.2rem; background: #8a4f37; }
.stack { display: grid; gap: .3rem; margin: .5rem 0; }
.line { display: flex; justify-content: center; font-size: clamp(.8rem, 5vw, 1.6rem); }
.rope { display: grid; grid-template-columns: 7rem 1fr; align-items: center; text-align: left; }
.rope span { height: .8rem; border-radius: 1rem; background: #8a5a2b; }
.pie { width: 8rem; aspect-ratio: 1; margin: .5rem auto; border-radius: 50%; border: 3px solid #9a6a33; }
.pie.of-2 { background: conic-gradient(#b5651d 0 50%, #f6dfae 0); }
.pie.of-4 { background: conic-gradient(#b5651d 0 25%, #f6dfae 0); }
.big { font-size: clamp(2rem, 12vw, 3.5rem); font-weight: 800; margin: .4rem 0; white-space: pre-wrap; }
.clock { width: 11rem; max-width: 100%; display: block; margin: .3rem auto; }
.clock circle { fill: #fff7db; stroke: #7a5a2b; stroke-width: 3; }
.clock text { font: 800 9px system-ui, sans-serif; text-anchor: middle; fill: #202445; }
.clock line { stroke: #202445; stroke-width: 2.5; stroke-linecap: round; }
.clock line.short { stroke: #b2402f; stroke-width: 4.5; }
.made { display: grid; grid-template-columns: repeat(5, 2.8rem); justify-content: center; align-content: start; min-height: 2.5rem; gap: .2rem; font-size: 1.4rem; }
.made span { padding: .1rem 0; border-radius: .5rem; background: #e4d2b0; }
.made span.fresh { background: #d9edbe; }
.friends { display: flex; justify-content: center; gap: .5rem; }
.friends > div { flex: 1; min-width: 0; padding: .4rem; border: 2px dashed #c8ba9f; border-radius: .8rem; }
.friends button { margin: .15rem; min-height: 2.75rem; padding: .3rem .6rem; }
.sea { position: relative; width: 14rem; height: 14rem; margin: .3rem auto; border-radius: 50%; background: #bfe4f2; }
.sea span { position: absolute; font-weight: 800; }
.sea .up { top: .3rem; left: 0; right: 0; }
.sea .down { bottom: .3rem; left: 0; right: 0; }
.sea .left { left: .5rem; top: 42%; }
.sea .right { right: .5rem; top: 42%; }
.sea b { position: absolute; inset: 3.5rem; display: grid; place-items: center; font-size: 2.5rem; transition: transform .4s; }
.sea i { font-style: normal; }
.placed { min-height: 1.6rem; display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem 1.6rem; font-weight: 800; }
@media (prefers-reduced-motion: reduce) { .sea b { transition: none; } }
</style>
