import PhotoSwipeLightbox from 'photoswipe/lightbox'
import 'photoswipe/style.css'

export function gererGalerie() {
  if (!document.querySelector('.galerie')) return // seulement sur la page Le jeu

  const galerie = new PhotoSwipeLightbox({
    gallery: '.galerie', // chaque carrousel est une galerie séparée
    children: '.photo',
    pswpModule: () => import('photoswipe'),
  })

  // PhotoSwipe besoin de l'adresse et taille de chaque images
  galerie.addFilter('domItemData', (donnees, element) => {
    const image = element.querySelector('img')
    donnees.src = image.src
    donnees.w = image.naturalWidth
    donnees.h = image.naturalHeight
    return donnees
  })

  galerie.init()

  // Carrousels, chaque flèche ou bouton fait défiler le sien
  document.querySelectorAll('[data-carrousel]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const carrousel = document.querySelector('#' + bouton.dataset.carrousel)
      const sens = Number(bouton.dataset.sens)
      const fin = carrousel.scrollWidth - carrousel.clientWidth

      // Repeat et back
      if (sens > 0 && carrousel.scrollLeft >= fin - 5) {
        carrousel.scrollTo({ left: 0, behavior: 'smooth' })
      } else if (sens < 0 && carrousel.scrollLeft <= 5) {
        carrousel.scrollTo({ left: fin, behavior: 'smooth' })
      } else {
        carrousel.scrollBy({ left: sens * carrousel.clientWidth, behavior: 'smooth' })
      }
    })
  })
}