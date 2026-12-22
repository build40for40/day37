<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import HeroOutfit from '../make/HeroOutfit.vue'
import playset from './dinosaur-art/playset.webp'
import triceratops from './dinosaur-art/triceratops.webp'

const props = defineProps<{ groups: number[]; locked: boolean; reveal: boolean }>()

const tapped = ref<number[]>([])
const total = computed(() => props.groups.reduce((sum, size) => sum + size, 0))
const trails = computed(() => {
  let number = 0
  return props.groups.map(size => Array.from({ length: size }, () => ++number))
})
const extraRows = computed(() => Math.max(0, props.groups.reduce((rows, size) => rows + Math.ceil(size / 5), 0) - 2))
watch(total, remaining => {
  tapped.value = tapped.value.filter(footprint => footprint <= remaining)
})
const markers = computed(() => new Map(tapped.value.map((footprint, index) => [footprint, index + 1])))

function mark(footprint: number) {
  if (props.locked || tapped.value.includes(footprint)) return
  tapped.value.push(footprint)
}
</script>

<template>
  <div class="playset" :class="{ revealed: reveal, grouped: groups.length > 1 }" :style="{ '--extra-rows': extraRows }">
    <img class="tray" :src="playset" alt="" />
    <HeroOutfit class="frog" world="jungle" hero="frog" />
    <div v-show="reveal" class="dinosaur">
      <img :src="triceratops" alt="" />
    </div>
    <div v-if="total" class="footprints" role="group" aria-label="Footprints to count">
      <div v-for="(trail, index) in trails" :key="index" class="trail">
        <button
          v-for="footprint in trail"
          :key="footprint"
          class="footprint"
          :class="{ counted: markers.has(footprint) }"
          :aria-label="markers.has(footprint) ? `Footprint ${footprint}, counted as ${markers.get(footprint)}` : `Footprint ${footprint}`"
          :aria-pressed="markers.has(footprint)"
          :disabled="locked"
          type="button"
          @click="mark(footprint)"
        >
          <span class="print" aria-hidden="true"></span>
          <span v-if="markers.has(footprint)" class="marker" aria-hidden="true">{{ markers.get(footprint) }}</span>
        </button>
      </div>
    </div>
  </div>
  <p v-if="total && !reveal" class="count-status" role="status">
    {{ tapped.length ? `${tapped.length} counted` : 'Tap each footprint to count it.' }}
  </p>
</template>

<style scoped>
.playset {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  --track-height: clamp(2.75rem, 11vw, 4rem);
  --trail-height: clamp(16.5rem, 54vw, 22rem);
  --extension: calc(var(--extra-rows) * (var(--track-height) + .12rem));
  height: calc(var(--trail-height) + var(--extension));
  margin: .6rem 0;
  border: 2px solid #806041;
  border-radius: .95rem;
  background: #dbad77;
}
.tray {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 42%;
}
.frog {
  position: absolute;
  bottom: calc(var(--trail-height) * .45 + var(--extension));
  left: 8%;
  width: clamp(4rem, 19%, 7.5rem);
  rotate: 7deg;
  filter: drop-shadow(1px 5px 3px #422b1c55);
  pointer-events: none;
}
.dinosaur {
  position: absolute;
  right: 5%;
  bottom: calc(var(--trail-height) * .43 + var(--extension));
  display: grid;
  width: clamp(8rem, 53%, 17.5rem);
  transform-origin: 70% 90%;
}
.revealed .dinosaur { animation: emerge 1.55s cubic-bezier(.2, .75, .35, 1) both; }
.dinosaur::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: auto 10% 0 12%;
  height: 13%;
  border-radius: 50%;
  background: #52351454;
  filter: blur(5px);
}
.dinosaur img { display: block; width: 100%; }
.revealed .frog { animation: notice .65s ease-out .55s both; }

.footprints {
  position: absolute;
  inset: auto 1.5% 4%;
  max-width: 28rem;
  margin-inline: auto;
}
.trail {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  row-gap: .12rem;
}
.trail + .trail { margin-top: .12rem; }
.grouped .trail + .trail { border-top: 2px dotted #86552f80; padding-top: .2rem; }
.footprint {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 0 20%;
  width: auto;
  min-height: 44px;
  height: var(--track-height);
  margin: 0;
  padding: 0;
  background: transparent;
  border-radius: .7rem;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.count-status { margin: 0 0 .55rem; text-align: center; font-weight: 800; color: #392850; }
.footprint:disabled { opacity: 1; cursor: default; }
.footprint:focus-visible { outline: 3px solid #231741; outline-offset: -3px; }
.print {
  width: clamp(2.05rem, 7.8vw, 3.25rem);
  aspect-ratio: 1.1;
  clip-path: polygon(44% 100%, 29% 95%, 23% 81%, 27% 65%, 8% 56%, 2% 40%, 5% 25%, 15% 24%, 34% 42%, 33% 16%, 40% 4%, 51% 1%, 59% 12%, 58% 41%, 77% 24%, 89% 22%, 97% 34%, 91% 49%, 75% 62%, 70% 67%, 67% 86%, 57% 96%);
  background: linear-gradient(155deg, #4a301b, #86552f);
  rotate: 27deg;
}
.footprint:nth-child(even) .print { rotate: 46deg; translate: 0 -3px; }
.counted .print { background: #315954; }
.marker {
  position: absolute;
  right: 3%;
  bottom: 1%;
  display: grid;
  place-items: center;
  min-width: 1.65rem;
  height: 1.65rem;
  padding-inline: .13rem;
  border: 2px solid #4d341c;
  border-radius: 50%;
  background: #ffdf84;
  color: #30200f;
  font-size: .98rem;
  line-height: 1;
  animation: stamp .22s ease-out both;
}

@keyframes stamp {
  from { transform: translateY(-.3rem) scale(.7); opacity: 0; }
  70% { transform: scale(1.18); }
}
@keyframes emerge {
  0% { opacity: 0; transform: translate(20%, -9%) scale(.79) rotate(5deg); clip-path: inset(0 18% 19% 36%); }
  28% { opacity: 1; transform: translate(13%, -5%) scale(.88) rotate(3deg); }
  52% { transform: translate(5%, -3%) scale(.96) rotate(-3deg); clip-path: inset(0); }
  76% { transform: translate(2%, -5%) scale(1.02) rotate(2deg); }
  100% { transform: none; clip-path: inset(0); }
}
@keyframes notice {
  0%, 100% { transform: none; }
  45% { transform: translateY(-10%) rotate(-11deg); }
}
@media (prefers-reduced-motion: reduce) {
  .revealed .dinosaur, .revealed .frog, .marker { animation: none; }
}
</style>
