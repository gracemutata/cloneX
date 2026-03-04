/** Page principale (landing) */
const mainPage = document.getElementById('main-page');

/** Footer de la landing page */
const landingFooter = document.getElementById('landing-footer');

/** Boutons de la landing */
const btnCreerCompte = document.getElementById('btn-creer-compte');
const btnSeConnecter = document.getElementById('btn-se-connecter');
const btnGoogle = document.getElementById('btn-google');
const btnApple = document.getElementById('btn-apple');

/** Lien "S'inscrire" dans la modal de connexion */
const linkInscription = document.getElementById('link-inscription');

/** Champs du formulaire */
const inputNom = document.getElementById('input-nom');
const inputEmail = document.getElementById('input-email');
const inputUsername = document.getElementById('input-username');
const inputPassword = document.getElementById('input-password');

/** Compteurs de caractères */
const nomCounter = document.getElementById('nom-counter');
const usernameCounter = document.getElementById('username-counter');

/** Sélecteurs de date de naissance */
const selectMois = document.getElementById('select-mois');
const selectJour = document.getElementById('select-jour');
const selectAnnee = document.getElementById('select-annee');

/** Bouton "Suivant" (étape 1 → étape 2) */
const btnSuivant = document.getElementById('btn-suivant');
/** Conteneurs des 3 étapes */
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const stepSuccess = document.getElementById('step-success');
/** Bouton retour (étape 2 → étape 1) */
const btnRetourStep1 = document.getElementById('btn-retour-step1');

/** Bouton "S'inscrire" (étape 2) */
const btnInscrire = document.getElementById('btn-inscrire');

/** Bouton "Continuer" (étape succès → feed) */
const btnContinuer = document.getElementById('btn-continuer');

/** Champs de récapitulatif (étape 2, lecture seule) */
const recapNom = document.getElementById('recap-nom');
const recapEmail = document.getElementById('recap-email');
const recapUsername = document.getElementById('recap-username');
const recapDate = document.getElementById('recap-date');

/** Champ identifiant (email ou username) */
const inputLogin = document.getElementById('input-login');

/** Champ mot de passe */
const inputLoginPassword = document.getElementById('input-login-password');

/** Zone d'affichage des erreurs de connexion */
const loginError = document.getElementById('login-error');

/** Bouton "Se connecter" */
const btnSuivantLogin = document.getElementById('btn-suivant-login');

// Générer les jours (1 à 31)
for (let i = 1; i <= 31; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i;
    selectJour.appendChild(opt);
}

// Générer les années (année courante → 1900)
const currentYear = new Date().getFullYear();
for (let i = currentYear; i >= 1900; i--) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i;
    selectAnnee.appendChild(opt);
}


// ==========================================
//  VALIDATION DU FORMULAIRE D'INSCRIPTION
//  Active/désactive le bouton "Suivant" en temps réel
function validateForm() {
    const nomOk = inputNom.value.trim().length > 0;
    const emailOk = inputEmail.value.trim().length > 0
        && inputEmail.value.includes('@')
        && inputEmail.value.includes('.');
    const usernameOk = inputUsername.value.trim().length >= 3;
    const passwordOk = inputPassword.value.length >= 6;
    const moisOk = selectMois.value !== '';
    const jourOk = selectJour.value !== '';
    const anneeOk = selectAnnee.value !== '';

    const valid = nomOk && emailOk && usernameOk && passwordOk && moisOk && jourOk && anneeOk;

    // Activer ou désactiver le bouton
    btnSuivant.disabled = !valid;
    btnSuivant.classList.toggle('disabled', !valid);
    btnSuivant.classList.toggle('enabled', valid);
}

// Écouteurs sur chaque champ pour validation en temps réel
inputNom.addEventListener('input', () => {
    nomCounter.textContent = `${inputNom.value.length}/50`;
    validateForm();
});

inputUsername.addEventListener('input', () => {
    // Auto-formatage : minuscules, pas d'espaces, uniquement lettres/chiffres/underscore
    inputUsername.value = inputUsername.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    usernameCounter.textContent = `${inputUsername.value.length}/20`;
    validateForm();
});

inputEmail.addEventListener('input', validateForm);
inputPassword.addEventListener('input', validateForm);
selectMois.addEventListener('change', validateForm);
selectJour.addEventListener('change', validateForm);
selectAnnee.addEventListener('change', validateForm);

/** Bouton "Créer un compte" → ouvre modal inscription */
btnCreerCompte.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

/** Bouton "S'inscrire avec Google" → ouvre modal inscription */
btnGoogle.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

/** Bouton "S'inscrire avec Apple" → ouvre modal inscription */
btnApple.addEventListener('click', () => {
    resetInscriptionForm();
    openModal(modalInscription);
});

/** Bouton "Se connecter" → ouvre modal connexion */
btnSeConnecter.addEventListener('click', () => {
    resetLoginForm();
    openModal(modalConnexion);
});

/** Lien "S'inscrire" dans la modal connexion → bascule vers inscription */
linkInscription.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(modalConnexion);
    // Petit délai pour laisser la transition de fermeture
    setTimeout(() => {
        resetInscriptionForm();
        openModal(modalInscription);
    }, 300);
});

/**
 * Étape 1 → Étape 2
 * Remplit les champs de récapitulatif avec les valeurs saisies
 */
btnSuivant.addEventListener('click', () => {
    if (btnSuivant.disabled) return;

    // Noms des mois pour le récapitulatif
    const moisNames = [
        '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    // Remplir les champs récapitulatifs
    recapNom.value = inputNom.value;
    recapEmail.value = inputEmail.value;
    recapUsername.value = '@' + inputUsername.value;
    recapDate.value = `${selectJour.value} ${moisNames[parseInt(selectMois.value)]} ${selectAnnee.value}`;

    // Basculer l'affichage
    step1.classList.add('hidden');
    step2.classList.remove('hidden');
});

/**
 * Étape 2 → Étape 1 (bouton retour)
 */
btnRetourStep1.addEventListener('click', () => {
    step2.classList.add('hidden');
    step1.classList.remove('hidden');
});


btnInscrire.addEventListener('click', async () => {
    // Indiquer le chargement
    btnInscrire.textContent = 'Inscription...';
    btnInscrire.disabled = true;
    btnInscrire.classList.add('loading');

    // Préparer les données utilisateur conformes à l'API
    const userData = {
        name: inputNom.value.trim(),
        username: inputUsername.value.trim(),
        email: inputEmail.value.trim(),
        password: inputPassword.value,
        phone: '',
        profilePicture: '',
        bio: '',
        location: '',
        website: '',
        createdAt: new Date().toISOString(),
        followers: 0,
        following: 0
    };

    try {
        // Vérifier la connexion à l'API
        await api.checkConnection();

        if (apiConnected) {
            // Créer l'utilisateur via l'API
            const created = await api.createUser(userData);
            console.log('✅ Utilisateur créé via API:', created);
            currentUser = created;
        } else {
            throw new Error('API non disponible');
        }
    } catch (err) {
        // Fallback : sauvegarder en localStorage
        console.log('⚠️ API non disponible — simulation locale:', err.message);
        const users = JSON.parse(localStorage.getItem('x_users') || '[]');
        userData.id = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        users.push(userData);
        localStorage.setItem('x_users', JSON.stringify(users));
        currentUser = userData;
    }

    // Afficher l'étape de succès après un court délai
    setTimeout(() => {
        step2.classList.add('hidden');
        stepSuccess.classList.remove('hidden');
    }, 800);
});


// ==========================================
//  CONNEXION — GET /users?email=&password=
//  Vérifie les identifiants auprès du serveur
//  Fallback : localStorage
// ==========================================

btnSuivantLogin.addEventListener('click', async () => {
    const identifier = inputLogin.value.trim();
    const password = inputLoginPassword.value;

    // Validation basique
    if (!identifier || !password) {
        showLoginError('Veuillez remplir tous les champs.');
        return;
    }

    // Indiquer le chargement
    btnSuivantLogin.textContent = 'Connexion...';
    btnSuivantLogin.disabled = true;

    try {
        await api.checkConnection();

        if (apiConnected) {
            // Rechercher l'utilisateur via l'API
            const user = await api.loginUser(identifier, password);

            if (user) {
                currentUser = user;
                console.log('✅ Connexion réussie:', user.name);
                closeModal(modalConnexion);
                setTimeout(() => navigateToFeed(), 300);
            } else {
                showLoginError('Identifiants incorrects. Vérifiez votre e‑mail/username et mot de passe.');
            }
        } else {
            // Fallback : rechercher dans le localStorage
            const users = JSON.parse(localStorage.getItem('x_users') || '[]');
            const user = users.find(u =>
                (u.email === identifier || u.username === identifier) && u.password === password
            );

            if (user) {
                currentUser = user;
                closeModal(modalConnexion);
                setTimeout(() => navigateToFeed(), 300);
            } else {
                showLoginError('API non disponible ou identifiants incorrects.');
            }
        }
    } catch (err) {
        console.error('Erreur connexion:', err);
        showLoginError('Erreur de connexion au serveur.');
    }

    // Restaurer le bouton
    btnSuivantLogin.textContent = 'Se connecter';
    btnSuivantLogin.disabled = false;
});


// ==========================================
//  CONTINUER → FEED (après inscription réussie)
// ==========================================

btnContinuer.addEventListener('click', () => {
    closeModal(modalInscription);
    setTimeout(() => {
        resetInscriptionForm();
        navigateToFeed();
    }, 300);
});


// ==========================================
//  FONCTIONS DE RÉINITIALISATION
// ==========================================

/**
 * Affiche un message d'erreur dans la modal de connexion
 * @param {string} msg - Le message d'erreur à afficher
 */
function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.add('visible');
    loginError.style.display = 'block';
}

/**
 * Réinitialise le formulaire de connexion
 * Efface les champs et masque les erreurs
 */
function resetLoginForm() {
    inputLogin.value = '';
    inputLoginPassword.value = '';
    loginError.textContent = '';
    loginError.classList.remove('visible');
    loginError.style.display = 'none';
    btnSuivantLogin.textContent = 'Se connecter';
    btnSuivantLogin.disabled = false;
}

/**
 * Réinitialise le formulaire d'inscription
 * Remet tous les champs à vide et revient à l'étape 1
 */
function resetInscriptionForm() {
    // Revenir à l'étape 1
    step1.classList.remove('hidden');
    step2.classList.add('hidden');
    stepSuccess.classList.add('hidden');

    // Vider tous les champs
    inputNom.value = '';
    inputEmail.value = '';
    inputUsername.value = '';
    inputPassword.value = '';
    selectMois.value = '';
    selectJour.value = '';
    selectAnnee.value = '';

    // Réinitialiser les compteurs
    nomCounter.textContent = '0/50';
    usernameCounter.textContent = '0/20';

    // Désactiver le bouton Suivant
    btnSuivant.disabled = true;
    btnSuivant.classList.add('disabled');
    btnSuivant.classList.remove('enabled');

    // Réinitialiser le bouton S'inscrire
    btnInscrire.textContent = "S'inscrire";
    btnInscrire.disabled = false;
    btnInscrire.classList.remove('loading');
}
