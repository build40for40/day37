import '../styles/base.css'
import { createApp } from 'vue'
import Adventure from '../adventure/Adventure.vue'
import { decodeDesign } from './design'
import Chapter from '../pilot/Chapter.vue'
import MathsMaker from './MathsMaker.vue'

const query = new URLSearchParams(window.location.search)
const pilot = query.has('pilot')
const maker = query.has('maker') || decodeDesign(window.location.hash)
document.title = pilot ? 'Who walked here? · 80 Numbers' : maker ? 'Maths Toybox · Make a maths game' : 'The History of the World in 80 Numbers'
createApp(pilot ? Chapter : maker ? MathsMaker : Adventure).mount('#app')
