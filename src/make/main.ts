import '../styles/base.css'
import { createApp } from 'vue'
import Adventure from '../adventure/Adventure.vue'
import { decodeDesign } from './design'
import Story from '../story/Story.vue'
import MathsMaker from './MathsMaker.vue'

const query = new URLSearchParams(window.location.search)
// The chapter 1 pilot's address now opens the full story.
const story = query.has('story') || query.has('pilot')
const maker = query.has('maker') || decodeDesign(window.location.hash)
document.title = story ? '80 Numbers: the story' : maker ? 'Maths Toybox · Make a maths game' : 'The History of the World in 80 Numbers'
createApp(story ? Story : maker ? MathsMaker : Adventure).mount('#app')
