import gsap from 'gsap'
import insecte1 from './assets/animations/insecte_1.gif'
import insecte2 from './assets/animations/insecte_2.gif'
import insecte3 from './assets/animations/insecte_3.gif'
import chauveSouris from './assets/animations/chauve_sourie.gif'
import serpent from './assets/animations/serpent.gif'
import feuJour from './assets/animations/feu_jour.gif'
import feuNuit from './assets/animations/feu_nuit.gif'
import Typed from 'typed.js'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin)

export function gsapAnimations() {
  preparerGrub()

  const mm = gsap.matchMedia()

  // Curseur Feu / Flamme amazing : avec une souris seulement (pas au doigt)
  mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => curseurFlamme())

  // Aucune animations si le visiteur demande moins de mouvement
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Des mobs / bestioles (thanks french) traversent l'écran la nuit :)
    lancerBestioles()

    // Rex /Dino fait des aller retours sur la bordure du footer
    const rex = document.querySelector('#rex')

    gsap.fromTo(rex, {
      // Commence à gauche de l'écran
      x: () => -rex.offsetWidth,
    }, {
      x: () => document.body.clientWidth - rex.offsetWidth,
      duration: 15,
      ease: 'none',
      repeat: -1,
      yoyo: true,
      // À chaque demi-tour : retourne de droite à gauche, normal de gauche à droite
      onRepeat: function () {
        const versLaGauche = this.iteration() % 2 === 0
        gsap.set(rex, { scaleX: versLaGauche ? -1 : 1 })
      },
    })

    // Les 3 pages, l'image du haut défile à la moitié de la vitesse (Effet scroll)
    const banniere = document.querySelector('#hero, #banniere')
    if (banniere) {
      gsap.to(banniere, {
        yPercent: 50,
        ease: 'none',
        scrollTrigger: { start: 0, end: () => banniere.offsetHeight, scrub: true },
      })
    }

    // Accueil, timeline + SplitText
    if (document.querySelector('#hero')) {
      // Timeline + SplitText, en pause jusqu'à la fin de l'écriture
      const texte = SplitText.create('#sous-titre', { type: 'words' })

      const intro = gsap.timeline({ paused: true })
        .from(texte.words, { y: 30, opacity: 0, stagger: 0.04 })
        .from('#zone-appel', { y: 15, opacity: 0, duration: 1, ease: 'power1.out' })

      // Typed.js, l'accroche s'écrit lettre par lettre
      const accroche = document.querySelector('#accroche')
      const phrase = accroche.textContent
      accroche.textContent = ''

      new Typed('#accroche', {
        strings: [phrase],
        typeSpeed: 50,
        onComplete: () => intro.play(),
      })

      // ScrollTrigger, les cartes apparaissent
      gsap.from('.carte', {
        y: 60,
        opacity: 0,
        stagger: 0.2,
        scrollTrigger: { trigger: '#lancement', start: 'top 80%' },
      })
    }

    // Le jeu et Contact, le titre s'écrit lettre par lettre, comme l'accroche
    const titre = document.querySelector('#titre-tape')
    if (titre) {
      const mot = titre.textContent
      titre.textContent = ''

      new Typed('#titre-tape', {
        strings: [mot],
        typeSpeed: 150, // plus lent que l'accroche, car titre plus court
      })
    }

    // Le jeu, SVG + zones
    if (document.querySelector('#parcours')) {
      // ScrollTrigger, les deux vagues / plantes se dessinent avec le scroll.
      // Leur bout reste visible à l'écran et finissent en bas de la page.
      gsap.from('.sentier', {
        drawSVG: '0%',
        ease: 'none',
        scrollTrigger: { trigger: '#contenu', start: 'top 60%', end: 'max', scrub: true },
      })

      // ScrollTrigger, chaque zone glisse un après l'autre
      document.querySelectorAll('.zone').forEach((zone) => {
        gsap.from(zone, {
          x: 40,
          opacity: 0,
          scrollTrigger: { trigger: zone, start: 'top 85%' },
        })
      })
    }
  })
}

// 3 clics sur une même carte = grub.
function preparerGrub() {
  const modele = document.querySelector('#grub')
  if (!modele) return // seulement accueil

  document.querySelectorAll('.carte').forEach((carte) => {
    let clics = 0

    carte.addEventListener('click', () => {
      clics = clics + 1
      if (clics < 3) return

      clics = 0

      // Une copie grub, pour pouvoir en avoir plusieurs
      const grub = modele.cloneNode()
      grub.removeAttribute('id')
      grub.classList.remove('hidden')
      modele.parentElement.appendChild(grub)

      // Position de la carte dans la page et pas seulement à l'écran
      const boite = carte.getBoundingClientRect()
      const departX = boite.left + window.scrollX + boite.width / 2 - grub.offsetWidth / 2
      const departY = boite.bottom + window.scrollY - grub.offsetHeight
      // La zone s'arrête au bas de la page : le grub est caché quand il en sort
      document.querySelector('#zone-grubs').style.height = `${document.body.offsetHeight}px`
      const finY = document.body.offsetHeight
      const duree = (finY - departY) / 90 // environ 90 pixels par seconde

      gsap.timeline({
        onComplete: () => grub.remove(), // Enlève la copie à la fin
      })
        .fromTo(grub, { x: departX, y: departY, scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' })
        .to(grub, { y: finY, duration: duree, ease: 'none' })
    })
  })
}

// Toutes les 4 secondes, la nuit, bestiole / mobs traverse l'écran
function lancerBestioles() {
  const interrupteur = document.querySelector('.theme-controller')
  const insectes = [insecte1, insecte2, insecte3]

  // Une zone de la hauteur page : les mobs défilent avec
  const zone = document.createElement('div')
  zone.className = 'absolute top-0 left-0 w-full overflow-hidden pointer-events-none z-50'
  document.body.appendChild(zone)

  setInterval(() => {
    if (!interrupteur.checked || document.hidden) return

    // Gambling de mobs: 55% insecte, 35% chauve-souris, 10% serpent, 
    const hasard = Math.random()
    let source = insectes[Math.floor(Math.random() * insectes.length)]
    let duree = 5

    if (hasard > 0.9) {
      source = serpent
      duree = 1.5
    } else if (hasard > 0.55) {
      source = chauveSouris
      duree = 3
    }

    const bestiole = document.createElement('img')
    bestiole.src = source
    bestiole.alt = ''
    bestiole.className = 'bestiole absolute left-0 w-10 [image-rendering:pixelated]'
    // Position dans page, à la hauteur qu'on regarde en ce moment
    zone.style.height = `${document.body.offsetHeight}px`
    bestiole.style.top = `${window.scrollY + window.innerHeight * (Math.random() * 0.8 + 0.1)}px`
    zone.appendChild(bestiole)

    // Une fois sur deux vers la droite, sinon vers la gauche
    const versLaDroite = Math.random() > 0.5
    const gauche = -60
    const droite = window.innerWidth + 60

    // Change rotation serpent (Vers le haut de base)
    if (source === serpent) {
      gsap.set(bestiole, { rotation: versLaDroite ? 90 : -90 })
    }

    gsap.fromTo(
      bestiole,
      { x: versLaDroite ? gauche : droite },
      {
        x: versLaDroite ? droite : gauche,
        duration: duree,
        ease: 'none',
        onComplete: () => bestiole.remove(),
      },
    )
  }, 4000)

  // Jour, mobs dies
  interrupteur.addEventListener('change', () => {
    if (!interrupteur.checked) {
      document.querySelectorAll('.bestiole').forEach((bestiole) => bestiole.remove())
    }
  })
}

// Une flamme / feu suit la souris : celle du jour ou celle de la nuit (Dans CSS)
function curseurFlamme() {
  const flamme = document.createElement('div')
  flamme.id = 'curseur'
  flamme.className = 'fixed top-0 left-0 z-[200000] pointer-events-none invisible'
  flamme.innerHTML = `
    <img src="${feuJour}" alt="" class="feu-jour w-8 [image-rendering:pixelated]" />
    <img src="${feuNuit}" alt="" class="feu-nuit w-8 [image-rendering:pixelated]" />`
  document.body.appendChild(flamme)
  document.documentElement.classList.add('curseur-feu') // cache la flèche de base

  // Le milieu de la flamme est placé sur la position de la souris
  gsap.set(flamme, { xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' })
  const placerX = gsap.quickSetter(flamme, 'x', 'px')
  const placerY = gsap.quickSetter(flamme, 'y', 'px')

  const suivre = (evenement) => {
    placerX(evenement.clientX)
    placerY(evenement.clientY)
  }

  // La flamme grossit sur ce qui est cliquable :), et disparait sur les champs de texte et Steam car life
  const survoler = (evenement) => {
    const cible = evenement.target
    const cachee = cible.closest('iframe, textarea, input:not([type="checkbox"])')
    const cliquable = cible.closest('a, button, label, .carte, .photo')
    gsap.set(flamme, { autoAlpha: cachee ? 0 : 1 })
    gsap.to(flamme, { scale: cliquable ? 1.4 : 1, duration: 0.2 })
  }

  // Souris sort de la fenêtre
  const cacher = () => gsap.set(flamme, { autoAlpha: 0 })

  document.addEventListener('pointermove', suivre)
  document.addEventListener('pointerover', survoler)
  document.documentElement.addEventListener('pointerleave', cacher)

  // Nettoyage si la condition du matchMedia change
  return () => {
    document.removeEventListener('pointermove', suivre)
    document.removeEventListener('pointerover', survoler)
    document.documentElement.removeEventListener('pointerleave', cacher)
    document.documentElement.classList.remove('curseur-feu')
    flamme.remove()
  }
}