import emailjs from '@emailjs/browser'

// Valeurs du compte EmailJS (Clé publique peut être dans le code)
const SERVICE = 'service_eo2uikz'
const GABARIT = 'template_qa1jofm'
const CLE_PUBLIQUE = 'uXq2bvPu2ocPTq75z'

export function gererFormulaire() {
  const formulaire = document.querySelector('#formulaire')
  if (!formulaire) return // Only sur la page Contact

  const retour = document.querySelector('#retour')

  function afficher(texte, classe) {
    retour.textContent = texte
    retour.classList.remove('hidden', 'alert-success', 'alert-error')
    retour.classList.add(classe)
  }

  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault() // empêche le rechargement de la page
    try {
      await emailjs.sendForm(SERVICE, GABARIT, formulaire, { publicKey: CLE_PUBLIQUE })
      afficher('Message envoyé, merci!', 'alert-success')
      formulaire.reset()
      document.querySelector('#son-envoi').play()
    } catch (erreur) {
      afficher("L'envoi a échoué. Réessaie plus tard.", 'alert-error')
    }
  })
}