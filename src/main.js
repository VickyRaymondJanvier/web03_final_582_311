import './style.css'
import { gsapAnimations } from './gsap.js'
import { gererSon } from './audio.js'
import { gererFormulaire } from './formulaire.js'
import { gererGalerie } from './galerie.js'

// Thème Jour / Nuit mémorisé
const interrupteur = document.querySelector('.theme-controller')

// LocalStorage switch
if (localStorage.getItem('theme') === 'dark') {
  interrupteur.checked = true
}

// Refresh, save
interrupteur.addEventListener('change', () => {
  if (interrupteur.checked) {
    localStorage.setItem('theme', 'dark')
  } else {
    localStorage.setItem('theme', 'light')
  }
})

gererSon()
gererFormulaire()
gererGalerie()
gsapAnimations()