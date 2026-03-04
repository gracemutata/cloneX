// =============================================
//  feed.js — Page Feed (après connexion)
//  Navigation vers le feed, chargement des données,
//  tendances (statiques), suggestions (API)
//  Dépend de : state.js, api.js, utils.js, tweet.js
// =============================================


// ==========================================
//  RÉFÉRENCE DOM — Page feed
// ==========================================

/** Container principal de la page feed */
const feedPage = document.getElementById('feed-page');


// ==========================================
//  DONNÉES STATIQUES — Tendances
//  Dans un vrai projet, cela viendrait d'une API
// ==========================================

const trendsData = [
    { category: 'Technologie · Tendance', name: '#IntelligenceArtificielle', count: '125K posts' },
    { category: 'Sport · Tendance', name: 'Paris Saint-Germain', count: '89,4K posts' },
    { category: 'Tendance en France', name: '#Climat2025', count: '67,2K posts' },
    { category: 'Divertissement · Tendance', name: 'Festival de Cannes', count: '45,1K posts' },
    { category: 'Tendance en France', name: '#Emploi', count: '34,8K posts' }
];


// ==========================================
//  NAVIGATION — Aller au feed après connexion/inscription
// ==========================================

/**
 * Bascule de la page landing vers la page feed
 * Met à jour l'UI, charge les données via l'API
 */
async function navigateToFeed() {
    // Cacher la landing
    mainPage.classList.add('hidden');
    landingFooter.classList.add('hidden');

    // Afficher le feed
    feedPage.classList.remove('hidden');

    // Mettre à jour les infos utilisateur dans l'interface
    updateUserInfo();

    // Changer le titre de la page
    document.title = 'Accueil / X';

    // Charger les tweets et utilisateurs depuis l'API
    await loadFeed();

    // Afficher les tendances (données statiques)
    renderTrends();

    // Charger les suggestions d'utilisateurs depuis l'API
    await loadSuggestions();
}


// ==========================================
//  MISE À JOUR DES INFOS UTILISATEUR
//  Met à jour le nom, le handle et l'avatar dans toute l'interface
// ==========================================

/**
 * Met à jour les éléments affichant l'info de l'utilisateur connecté
 * - Sidebar : nom, handle, avatar
 * - Zone de composition : avatar
 */
function updateUserInfo() {
    if (!currentUser) return;

    const displayName = currentUser.name || currentUser.nom || 'Utilisateur';
    const handle = '@' + (currentUser.username || displayName.toLowerCase().replace(/\s+/g, ''));
    const initials = displayName.charAt(0).toUpperCase();

    // Mettre à jour la sidebar gauche
    document.getElementById('nav-user-name').textContent = displayName;
    document.getElementById('nav-user-handle').textContent = handle;
    document.getElementById('nav-avatar').textContent = initials;

    // Mettre à jour les zones de composition
    document.getElementById('compose-avatar').textContent = initials;
    document.getElementById('modal-compose-avatar').textContent = initials;
}


// ==========================================
//  CHARGEMENT DU FEED — GET /tweets + GET /users
//  Récupère tous les tweets et utilisateurs
// ==========================================

/**
 * Charge les tweets depuis l'API et met à jour le cache utilisateurs
 * Affiche un loader pendant le chargement
 */
async function loadFeed() {
    const loader = document.getElementById('feed-loader');
    const container = document.getElementById('tweets-container');

    // Afficher le spinner de chargement
    loader.style.display = 'flex';
    container.innerHTML = '';

    try {
        await api.checkConnection();

        if (apiConnected) {
            // Charger tous les utilisateurs pour le cache
            const users = await api.getUsers();
            users.forEach(u => { usersCache[u.id] = u; });

            // Charger tous les tweets (triés par date décroissante)
            tweetsData = await api.getTweets();

            console.log(`✅ Feed chargé: ${tweetsData.length} tweets, ${users.length} utilisateurs`);
        } else {
            throw new Error('API non disponible');
        }
    } catch (err) {
        console.log('⚠️ API non disponible — utilisation des données locales:', err.message);
        tweetsData = [];
    }

    // Afficher les tweets dans le DOM
    renderTweets();

    // Masquer le loader
    loader.style.display = 'none';
}


// ==========================================
//  RENDU DES TENDANCES — Sidebar droite
// ==========================================

/**
 * Affiche les tendances dans la sidebar droite
 * Chaque tendance contient : catégorie, nom, nombre de posts
 */
function renderTrends() {
    const container = document.getElementById('trends-container');
    container.innerHTML = '';

    trendsData.forEach(trend => {
        const item = document.createElement('div');
        item.className = 'trend-item';
        item.innerHTML = `
            <div class="trend-category">${trend.category}</div>
            <div class="trend-name">${trend.name}</div>
            <div class="trend-count">${trend.count}</div>
        `;
        container.appendChild(item);
    });
}


// ==========================================
//  CHARGEMENT DES SUGGESTIONS — GET /users
//  Affiche des profils à suivre dans la sidebar droite
// ==========================================

/**
 * Charge les suggestions d'utilisateurs depuis l'API
 * Exclut l'utilisateur courant, affiche max 3 profils
 * Fallback avec des données statiques si l'API est indisponible
 */
async function loadSuggestions() {
    const container = document.getElementById('suggestions-container');
    container.innerHTML = '';

    let suggestionsUsers = [];

    if (apiConnected) {
        try {
            const allUsers = await api.getUsers();

            // Exclure l'utilisateur connecté des suggestions
            suggestionsUsers = allUsers
                .filter(u => currentUser && u.id !== currentUser.id)
                .slice(0, 3); // Maximum 3 suggestions
        } catch (err) {
            console.log('⚠️ Erreur chargement suggestions:', err.message);
        }
    }

    // Fallback si aucun utilisateur trouvé
    if (suggestionsUsers.length === 0) {
        suggestionsUsers = [
            { name: 'Xavier Niel', username: 'xavier75', followers: 500 },
            { name: 'Léa Salamé', username: 'leasalame', followers: 300 },
            { name: 'OVHcloud', username: 'ovhcloud', followers: 200 }
        ];
    }

    renderSuggestions(suggestionsUsers);
}


// ==========================================
//  RENDU DES SUGGESTIONS
// ==========================================

/**
 * Affiche les suggestions d'utilisateurs dans le DOM
 * Chaque suggestion contient : avatar, nom, handle, bouton "Suivre"
 * @param {Array} users - Liste des utilisateurs à afficher
 */
function renderSuggestions(users) {
    const container = document.getElementById('suggestions-container');
    container.innerHTML = '';

    users.forEach(user => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';

        // Avatar
        const initials = (user.name || 'U').charAt(0).toUpperCase();
        const color = stringToColor(user.username || user.name);

        // Badge vérifié
        const isVerified = (user.followers || 0) > 100;
        const verifiedBadge = isVerified
            ? `<svg viewBox="0 0 22 22" width="16" height="16" fill="#1d9bf0" style="margin-left:2px; vertical-align:middle;"><path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.855-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.607-.274 1.264-.144 1.897.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"/></svg>`
            : '';

        item.innerHTML = `
            <div class="avatar-circle" style="background-color:${color}; width:40px; height:40px; font-size:14px;">${initials}</div>
            <div class="suggestion-info">
                <span class="suggestion-name">${user.name || 'Utilisateur'}${verifiedBadge}</span>
                <span class="suggestion-handle">@${user.username || 'user'}</span>
            </div>
            <button class="btn-follow" data-handle="@${user.username}">Suivre</button>
        `;

        container.appendChild(item);
    });
}
