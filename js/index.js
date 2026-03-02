// === Éléments DOM ===
const modalInscription = document.getElementById('modal-inscription');
const modalConnexion = document.getElementById('modal-connexion');
const btnCreerCompte = document.getElementById('btn-creer-compte');
const btnSeConnecter = document.getElementById('btn-se-connecter');
const btnGoogle = document.getElementById('btn-google');
const btnApple = document.getElementById('btn-apple');
const modalCloseInscription = document.getElementById('modal-close-inscription');
const modalCloseConnexion = document.getElementById('modal-close-connexion');
const linkInscription = document.getElementById('link-inscription');

// Formulaire
const inputNom = document.getElementById('input-nom');
const inputEmail = document.getElementById('input-email');
const nomCounter = document.getElementById('nom-counter');
const selectMois = document.getElementById('select-mois');
const selectJour = document.getElementById('select-jour');
const selectAnnee = document.getElementById('select-annee');
const btnSuivant = document.getElementById('btn-suivant');

// Steps
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const stepSuccess = document.getElementById('step-success');
const btnRetourStep1 = document.getElementById('btn-retour-step1');
const btnInscrire = document.getElementById('btn-inscrire');
const btnContinuer = document.getElementById('btn-continuer');

// Récapitulatif
const recapNom = document.getElementById('recap-nom');
const recapEmail = document.getElementById('recap-email');
const recapDate = document.getElementById('recap-date');


// =============================================
//  INITIALISATION — Remplir les selects
// =============================================

// Jours (1-31)
for (let i = 1; i <= 31; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i;
    selectJour.appendChild(opt);
}

// Années (actuelle → 1900)
const currentYear = new Date().getFullYear();
for (let i = currentYear; i >= 1900; i--) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i;
    selectAnnee.appendChild(opt);
}


// =============================================
//  VALIDATION DU FORMULAIRE
// =============================================

inputNom.addEventListener('input', () => {
    nomCounter.textContent = `${inputNom.value.length}/50`;
    validateForm();
});

inputEmail.addEventListener('input', validateForm);
selectMois.addEventListener('change', validateForm);
selectJour.addEventListener('change', validateForm);
selectAnnee.addEventListener('change', validateForm);

function validateForm() {
    const nomOk = inputNom.value.trim().length > 0;
    const emailOk = inputEmail.value.trim().length > 0 && inputEmail.value.includes('@');
    const moisOk = selectMois.value !== '';
    const jourOk = selectJour.value !== '';
    const anneeOk = selectAnnee.value !== '';

    const valid = nomOk && emailOk && moisOk && jourOk && anneeOk;

    btnSuivant.disabled = !valid;

    if (valid) {
        btnSuivant.classList.remove('disabled');
        btnSuivant.classList.add('enabled');
    } else {
        btnSuivant.classList.add('disabled');
        btnSuivant.classList.remove('enabled');
    }
}


// =============================================
//  GESTION DES MODALS
// =============================================

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Ouvrir inscription
btnCreerCompte.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

btnGoogle.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

btnApple.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

// Ouvrir connexion
btnSeConnecter.addEventListener('click', () => openModal(modalConnexion));

// Fermer modals (bouton ✕)
modalCloseInscription.addEventListener('click', () => closeModal(modalInscription));
modalCloseConnexion.addEventListener('click', () => closeModal(modalConnexion));

// Lien "S'inscrire" dans modal connexion
linkInscription.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(modalConnexion);
    setTimeout(() => {
        resetInscriptionForm();
        openModal(modalInscription);
    }, 300);
});

// Fermer en cliquant sur l'overlay
modalInscription.addEventListener('click', (e) => {
    if (e.target === modalInscription) closeModal(modalInscription);
});
modalConnexion.addEventListener('click', (e) => {
    if (e.target === modalConnexion) closeModal(modalConnexion);
});

// Fermer avec Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal(modalInscription);
        closeModal(modalConnexion);
    }
});


// =============================================
//  NAVIGATION ENTRE LES ÉTAPES
// =============================================

// Étape 1 → Étape 2
btnSuivant.addEventListener('click', () => {
    if (btnSuivant.disabled) return;

    const moisNames = [
        '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    recapNom.value = inputNom.value;
    recapEmail.value = inputEmail.value;
    recapDate.value = `${selectJour.value} ${moisNames[parseInt(selectMois.value)]} ${selectAnnee.value}`;

    step1.classList.add('hidden');
    step2.classList.remove('hidden');
});

// Retour Étape 2 → Étape 1
btnRetourStep1.addEventListener('click', () => {
    step2.classList.add('hidden');
    step1.classList.remove('hidden');
});


// =============================================
//  INSCRIPTION — Appel API (fetch)
// =============================================

btnInscrire.addEventListener('click', async () => {
    btnInscrire.textContent = 'Inscription...';
    btnInscrire.disabled = true;
    btnInscrire.classList.add('loading');

    const userData = {
        nom: inputNom.value.trim(),
        email: inputEmail.value.trim(),
        dateNaissance: `${selectAnnee.value}-${String(selectMois.value).padStart(2, '0')}-${String(selectJour.value).padStart(2, '0')}`,
        createdAt: new Date().toISOString()
    };

    try {
        // Appel API réel vers JSON Server
        const response = await fetch('http://localhost:3000/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Utilisateur créé via API:', data);
        }
    } catch (err) {
        // Fallback : stockage localStorage
        console.log('API non disponible — simulation locale:', userData);
        const users = JSON.parse(localStorage.getItem('x_users') || '[]');
        userData.id = users.length + 1;
        users.push(userData);
        localStorage.setItem('x_users', JSON.stringify(users));
    }

    // Afficher succès
    setTimeout(() => {
        step2.classList.add('hidden');
        stepSuccess.classList.remove('hidden');
    }, 800);
});

// Bouton Continuer (après succès)
btnContinuer.addEventListener('click', () => {
    closeModal(modalInscription);
    setTimeout(resetInscriptionForm, 300);
});


// =============================================
//  RESET DU FORMULAIRE
// =============================================

function resetInscriptionForm() {
    step1.classList.remove('hidden');
    step2.classList.add('hidden');
    stepSuccess.classList.add('hidden');

    inputNom.value = '';
    inputEmail.value = '';
    selectMois.value = '';
    selectJour.value = '';
    selectAnnee.value = '';
    nomCounter.textContent = '0/50';

    btnSuivant.disabled = true;
    btnSuivant.classList.add('disabled');
    btnSuivant.classList.remove('enabled');

    btnInscrire.textContent = "S'inscrire";
    btnInscrire.disabled = false;
    btnInscrire.classList.remove('loading');
}
