// =============================================
//  modal.js — Gestion des modals (pop-ups)
//  Ouvrir, fermer, overlay, touche Escape
//  Dépend de : aucun autre module JS
// =============================================


// ==========================================
//  RÉFÉRENCES DOM — Modals
// ==========================================

/** Modal d'inscription (3 étapes) */
const modalInscription = document.getElementById('modal-inscription');

/** Modal de connexion */
const modalConnexion = document.getElementById('modal-connexion');

/** Modal "Poster un tweet" (depuis la sidebar) */
const modalPoster = document.getElementById('modal-poster');


// ==========================================
//  FONCTIONS D'OUVERTURE / FERMETURE
// ==========================================

/**
 * Ouvre une modal en ajoutant la classe 'active'
 * Bloque le scroll de la page en arrière-plan
 * @param {HTMLElement} modal - L'élément modal à ouvrir
 */
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Ferme une modal en retirant la classe 'active'
 * Restaure le scroll de la page
 * @param {HTMLElement} modal - L'élément modal à fermer
 */
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}


// ==========================================
//  ÉVÉNEMENTS — Boutons de fermeture (✕)
// ==========================================

/** Bouton ✕ de la modal inscription */
document.getElementById('modal-close-inscription').addEventListener('click', () => {
    closeModal(modalInscription);
});

/** Bouton ✕ de la modal connexion */
document.getElementById('modal-close-connexion').addEventListener('click', () => {
    closeModal(modalConnexion);
});

/** Bouton ✕ de la modal poster */
document.getElementById('modal-close-poster').addEventListener('click', () => {
    closeModal(modalPoster);
});


// ==========================================
//  ÉVÉNEMENTS — Clic sur l'overlay (fond gris)
//  Ferme la modal quand on clique en dehors du contenu
// ==========================================

[modalInscription, modalConnexion, modalPoster].forEach(modal => {
    modal.addEventListener('click', (e) => {
        // Vérifier que le clic est sur l'overlay et non sur le contenu
        if (e.target === modal) {
            closeModal(modal);
        }
    });
});


// ==========================================
//  ÉVÉNEMENT — Touche Escape
//  Ferme toutes les modals ouvertes + popups
// ==========================================

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal(modalInscription);
        closeModal(modalConnexion);
        closeModal(modalPoster);

        // Fermer aussi le popup utilisateur et les dropdowns
        // (fonctions définies dans ui.js et tweet.js)
        if (typeof closeUserPopup === 'function') closeUserPopup();
        if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
    }
});
