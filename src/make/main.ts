import '../styles/base.css'
import { createApp } from 'vue'
import Adventure from '../adventure/Adventure.vue'
import { decodeDesign } from './design'
import Story from '../story/Story.vue'
import MathsMaker from './MathsMaker.vue'

const query = new URLSearchParams(window.location.search)
const maker = query.has('maker') || decodeDesign(window.location.hash)
// The first adventure keeps its replay links. Everything else opens the ten chapter story.
const adventure = ['adventure', 'dinosaur', 'mystery'].some((name) => query.has(name))
document.title = maker ? 'Maths Toybox · Day 37'
  : adventure ? 'The original time adventure · Day 37'
    : 'The History of the World in 80 Numbers'
createApp(maker ? MathsMaker : adventure ? Adventure : Story).mount('#app')
