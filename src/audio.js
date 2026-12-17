export function gererSon() {
  const musique = document.querySelector('#musique')
  const bouton = document.querySelector('#bouton-son')

  musique.volume = 0.4

  // Le son start avec click / clique
  bouton.addEventListener('click', () => {
    if (musique.paused) {
      musique.play()
      bouton.innerHTML = 'Couper la musique <span class="icon-volume-x"></span>'
    } else {
      musique.pause()
      bouton.innerHTML = "S'ambiancer <span class='icon-music'></span>"
    }
  })

  // Un effet boutons, un autre pour les animations
  ajouterEffet('.btn, .theme-controller', '#son-clic')
  ajouterEffet('.zone, .photo, .carte', '#son-animation')
  ajouterEffetAuxLiens()
}

function ajouterEffet(cible, idSon) {
  const son = document.querySelector(idSon)

  document.querySelectorAll(cible).forEach((element) => {
    element.addEventListener('click', () => {
      son.currentTime = 0
      son.play()
    })
  })
}

// Menu, laisse le son jouer avant de changer de page / Imposer mon son :)
function ajouterEffetAuxLiens() {
  const son = document.querySelector('#son-clic')

  document.querySelectorAll('nav a, #appel').forEach((lien) => {
    lien.addEventListener('click', (evenement) => {
      evenement.preventDefault()
      son.currentTime = 0
      son.play()

      setTimeout(() => {
        window.location.href = lien.href
      }, 250)
    })
  })
}