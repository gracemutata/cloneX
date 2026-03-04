// =============================================
//  tweet.js — Gestion des tweets
//  Rendu, création, interactions (like, retweet,
//  bookmark), suppression, composition
//  Dépend de : state.js, api.js, utils.js
// =============================================


// ==========================================
//  RENDU DES TWEETS DANS LE FEED
// ==========================================

/**
 * Affiche tous les tweets dans le container du feed
 * Si aucun tweet, affiche un message de bienvenue
 */
function renderTweets() {
    const container = document.getElementById('tweets-container');
    container.innerHTML = '';

    // Vérifier s'il y a des tweets à afficher
    if (tweetsData.length === 0) {
        container.innerHTML = `
            <div class="feed-empty">
                <h3>Bienvenue sur X !</h3>
                <p>Aucun tweet pour le moment. Soyez le premier à poster quelque chose ! 🚀</p>
            </div>
        `;
        return;
    }

    // Créer et ajouter chaque carte de tweet
    tweetsData.forEach(tweet => {
        container.appendChild(createTweetElement(tweet));
    });
}


// ==========================================
//  CRÉATION D'UN ÉLÉMENT TWEET (DOM)
// ==========================================

/**
 * Crée un élément DOM complet pour un tweet
 * Inclut : avatar, en-tête, contenu, médias, actions
 * @param {Object} tweet - Les données du tweet
 * @returns {HTMLElement} L'élément div.tweet-card
 */
function createTweetElement(tweet) {
    // Résoudre l'utilisateur depuis le cache
    const user = usersCache[tweet.userId] || {};
    const displayName = user.name || 'Utilisateur';
    const handle = '@' + (user.username || 'utilisateur');
    const initials = displayName.charAt(0).toUpperCase();
    const avatarColor = stringToColor(user.username || displayName);

    // Badge vérifié : simple heuristique basée sur les followers
    const isVerified = (user.followers || 0) > 100;

    // Vérifier si le tweet appartient à l'utilisateur connecté
    const isOwnTweet = currentUser && (tweet.userId === currentUser.id);

    // Récupérer l'état d'interaction local
    const interaction = getInteraction(tweet.id);

    // Créer la carte du tweet
    const card = document.createElement('div');
    card.className = 'tweet-card';
    card.setAttribute('data-tweet-id', tweet.id);

    // Badge vérifié (SVG bleu)
    const verifiedBadge = isVerified
        ? `<span class="tweet-verified"><svg viewBox="0 0 22 22" width="18" height="18" fill="#1d9bf0"><path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.855-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.607-.274 1.264-.144 1.897.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"/></svg></span>`
        : '';

    // Médias (images)
    let mediaHTML = '';
    if (tweet.media && tweet.media.length > 0) {
        tweet.media.forEach(m => {
            if (m.type === 'image') {
                mediaHTML += `<img src="${m.url}" class="tweet-image" alt="Tweet media" onerror="this.style.display='none'">`;
            }
        });
    }

    // Bouton menu (••• seulement pour ses propres tweets)
    const menuBtn = isOwnTweet
        ? `<button class="tweet-menu-btn" data-tweet-id="${tweet.id}" title="Plus">
               <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                   <path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/>
               </svg>
           </button>`
        : '';

    // Compteurs
    const likesCount = tweet.likes || 0;
    const retweetsCount = tweet.retweets || 0;
    const repliesCount = Array.isArray(tweet.replies) ? tweet.replies.length : 0;

    // Chemin SVG du cœur (rempli si liké, vide sinon)
    const heartPathFilled = '<path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.45-4.55-.782-6.14.657-1.57 2.046-2.65 3.768-2.75 2.098-.12 3.858 1.05 4.9 2.76 1.043-1.71 2.804-2.88 4.9-2.76 1.722.1 3.111 1.18 3.769 2.75.669 1.59.578 3.64-.787 6.14z"/>';
    const heartPathEmpty = '<path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.56-1.13-1.666-1.84-2.908-1.91zm4.187 3.09c-.217 4.31-5.142 7.86-7.451 9.26-.392.24-.863.24-1.255 0-2.311-1.4-7.234-4.95-7.451-9.26-.137-2.72 1.515-5.08 4.171-5.09 1.896-.01 3.434.98 4.102 2.15.668-1.17 2.206-2.16 4.102-2.15 2.656.01 4.308 2.37 4.171 5.09h-.389z"/>';

    // Chemin SVG du signet (rempli si bookmarké)
    const bookmarkPathFilled = '<path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z"/>';
    const bookmarkPathEmpty = '<path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z"/>';

    // Construire le HTML de la carte
    card.innerHTML = `
        <div class="tweet-avatar" style="background-color:${avatarColor}">${initials}</div>
        <div class="tweet-body">
            ${menuBtn}
            <div class="tweet-header">
                <span class="tweet-name">${displayName}</span>
                ${verifiedBadge}
                <span class="tweet-handle">${handle}</span>
                <span class="tweet-dot">·</span>
                <span class="tweet-time">${timeAgo(tweet.createdAt)}</span>
            </div>
            <div class="tweet-text">${formatTweetText(tweet.content)}</div>
            ${mediaHTML}
            <div class="tweet-actions">
                <button class="tweet-action reply" data-id="${tweet.id}">
                    <span class="action-icon">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="#71767b">
                            <path d="M1.751 10c0-4.42 3.354-8 7.498-8s7.498 3.58 7.498 8c0 4.42-3.354 8-7.498 8-1.526 0-2.95-.456-4.138-1.24l-3.882.53.574-3.55A7.85 7.85 0 011.751 10zm4.09 5.523l.322.228c.906.64 1.988.99 3.088.99 3.05 0 5.498-2.685 5.498-6s-2.449-6-5.498-6-5.498 2.685-5.498 6c0 1.17.328 2.29.95 3.27l.254.41-.4 2.467 2.284-.312v-.053z"/>
                        </svg>
                    </span>
                    <span class="action-count">${repliesCount > 0 ? formatNumber(repliesCount) : ''}</span>
                </button>
                <button class="tweet-action retweet ${interaction.retweeted ? 'active' : ''}" data-id="${tweet.id}">
                    <span class="action-icon">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="${interaction.retweeted ? '#00ba7c' : '#71767b'}">
                            <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.791-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.791 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/>
                        </svg>
                    </span>
                    <span class="action-count">${retweetsCount > 0 ? formatNumber(retweetsCount) : ''}</span>
                </button>
                <button class="tweet-action like ${interaction.liked ? 'active' : ''}" data-id="${tweet.id}">
                    <span class="action-icon">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="${interaction.liked ? '#f91880' : '#71767b'}">
                            ${interaction.liked ? heartPathFilled : heartPathEmpty}
                        </svg>
                    </span>
                    <span class="action-count">${likesCount > 0 ? formatNumber(likesCount) : ''}</span>
                </button>
                <button class="tweet-action views" data-id="${tweet.id}">
                    <span class="action-icon">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="#71767b">
                            <path d="M8.75 21V3h2v18h-2zM18.75 21V8.5h2V21h-2zM13.75 21v-6h2v6h-2zM3.75 21v-3h2v3h-2z"/>
                        </svg>
                    </span>
                    <span class="action-count">${formatNumber((likesCount + retweetsCount) * 12 + repliesCount * 5)}</span>
                </button>
                <button class="tweet-action bookmark ${interaction.bookmarked ? 'active' : ''}" data-id="${tweet.id}">
                    <span class="action-icon">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="${interaction.bookmarked ? '#1d9bf0' : '#71767b'}">
                            ${interaction.bookmarked ? bookmarkPathFilled : bookmarkPathEmpty}
                        </svg>
                    </span>
                </button>
            </div>
        </div>
    `;

    return card;
}


// ==========================================
//  INTERACTIONS SUR LES TWEETS (délégation d'événements)
//  Gère : Like, Retweet, Bookmark
//  Utilise PATCH /tweets/:id pour persister les changements
// ==========================================

document.addEventListener('click', async (e) => {
    // Trouver le bouton d'action le plus proche
    const action = e.target.closest('.tweet-action');
    if (!action) return;
    e.stopPropagation();

    // Identifier le tweet concerné
    const tweetId = parseInt(action.dataset.id) || action.dataset.id;
    const tweet = tweetsData.find(t => t.id == tweetId);
    if (!tweet) return;

    const interaction = getInteraction(tweetId);

    // ====== ACTION : LIKE (❤️) ======
    if (action.classList.contains('like')) {
        // Toggle l'état liké
        interaction.liked = !interaction.liked;
        const newLikes = (tweet.likes || 0) + (interaction.liked ? 1 : -1);
        tweet.likes = Math.max(0, newLikes);

        // Mettre à jour l'UI
        action.classList.toggle('active', interaction.liked);

        // Animation pop sur le like
        if (interaction.liked) {
            action.classList.add('pop');
            setTimeout(() => action.classList.remove('pop'), 350);
        }

        // Changer l'icône SVG (cœur rempli / vide)
        const svg = action.querySelector('svg');
        svg.setAttribute('fill', interaction.liked ? '#f91880' : '#71767b');
        svg.innerHTML = interaction.liked
            ? '<path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.45-4.55-.782-6.14.657-1.57 2.046-2.65 3.768-2.75 2.098-.12 3.858 1.05 4.9 2.76 1.043-1.71 2.804-2.88 4.9-2.76 1.722.1 3.111 1.18 3.769 2.75.669 1.59.578 3.64-.787 6.14z"/>'
            : '<path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.56-1.13-1.666-1.84-2.908-1.91zm4.187 3.09c-.217 4.31-5.142 7.86-7.451 9.26-.392.24-.863.24-1.255 0-2.311-1.4-7.234-4.95-7.451-9.26-.137-2.72 1.515-5.08 4.171-5.09 1.896-.01 3.434.98 4.102 2.15.668-1.17 2.206-2.16 4.102-2.15 2.656.01 4.308 2.37 4.171 5.09h-.389z"/>';

        // Mettre à jour le compteur
        action.querySelector('.action-count').textContent = tweet.likes > 0 ? formatNumber(tweet.likes) : '';

        // Persister via PATCH /tweets/:id
        if (apiConnected) {
            try {
                await api.updateTweet(tweetId, { likes: tweet.likes });
                console.log(`✅ PATCH /tweets/${tweetId} — likes: ${tweet.likes}`);
            } catch (err) {
                console.log('⚠️ PATCH échoué:', err.message);
            }
        }
    }

    // ====== ACTION : RETWEET (🔄) ======
    if (action.classList.contains('retweet')) {
        interaction.retweeted = !interaction.retweeted;
        const newRetweets = (tweet.retweets || 0) + (interaction.retweeted ? 1 : -1);
        tweet.retweets = Math.max(0, newRetweets);

        // Mettre à jour l'UI
        action.classList.toggle('active', interaction.retweeted);
        action.querySelector('svg').setAttribute('fill', interaction.retweeted ? '#00ba7c' : '#71767b');
        action.querySelector('.action-count').textContent = tweet.retweets > 0 ? formatNumber(tweet.retweets) : '';

        // Persister via PATCH /tweets/:id
        if (apiConnected) {
            try {
                await api.updateTweet(tweetId, { retweets: tweet.retweets });
                console.log(`✅ PATCH /tweets/${tweetId} — retweets: ${tweet.retweets}`);
            } catch (err) {
                console.log('⚠️ PATCH échoué:', err.message);
            }
        }
    }

    // ====== ACTION : BOOKMARK (🔖) ======
    if (action.classList.contains('bookmark')) {
        interaction.bookmarked = !interaction.bookmarked;

        // Mettre à jour l'UI
        action.classList.toggle('active', interaction.bookmarked);
        const svg = action.querySelector('svg');
        svg.setAttribute('fill', interaction.bookmarked ? '#1d9bf0' : '#71767b');
        svg.innerHTML = interaction.bookmarked
            ? '<path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z"/>'
            : '<path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z"/>';

        // Notification toast
        showToast(interaction.bookmarked ? 'Tweet ajouté aux Signets' : 'Tweet retiré des Signets');
    }
});


// ==========================================
//  SUPPRESSION DE TWEET — DELETE /tweets/:id
//  Menu contextuel (•••) + dropdown "Supprimer"
// ==========================================

/**
 * Gestion des clics sur le menu de tweet et l'action de suppression
 * Utilise la délégation d'événements sur le document
 */
document.addEventListener('click', async (e) => {
    // Clic sur le bouton menu (•••)
    const menuBtn = e.target.closest('.tweet-menu-btn');
    if (menuBtn) {
        e.stopPropagation();
        const tweetId = menuBtn.dataset.tweetId;
        toggleDropdown(menuBtn, tweetId);
        return;
    }

    // Clic sur "Supprimer" dans le dropdown
    const deleteItem = e.target.closest('.tweet-dropdown-item[data-action="delete"]');
    if (deleteItem) {
        e.stopPropagation();
        const tweetId = deleteItem.dataset.tweetId;
        await deleteTweet(tweetId);
        return;
    }

    // Clic ailleurs → fermer tous les dropdowns
    closeAllDropdowns();
});

/**
 * Affiche ou masque le dropdown de suppression
 * @param {HTMLElement} menuBtn - Le bouton ••• cliqué
 * @param {string|number} tweetId - L'ID du tweet
 */
function toggleDropdown(menuBtn, tweetId) {
    // Fermer les autres dropdowns ouverts
    closeAllDropdowns();

    // Si le dropdown existe déjà, le fermer
    const existing = menuBtn.parentElement.querySelector('.tweet-dropdown');
    if (existing) {
        existing.remove();
        return;
    }

    // Créer le dropdown
    const dropdown = document.createElement('div');
    dropdown.className = 'tweet-dropdown';
    dropdown.innerHTML = `
        <div class="tweet-dropdown-item" data-action="delete" data-tweet-id="${tweetId}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="#f4212e">
                <path d="M16 6V4.5C16 3.12 14.88 2 13.5 2h-3C9.11 2 8 3.12 8 4.5V6H3v2h1.06l.81 11.21C4.98 20.78 6.28 22 7.86 22h8.27c1.58 0 2.89-1.22 2.99-2.79L19.93 8H21V6h-5zm-6-1.5c0-.28.22-.5.5-.5h3c.27 0 .5.22.5.5V6h-4V4.5zM17.13 19.12c-.04.52-.47.88-.99.88H7.86c-.52 0-.95-.36-.99-.88L6.07 8h11.85l-.79 11.12zM9 17h2V10H9v7zm4 0h2V10h-2v7z"/>
            </svg>
            Supprimer
        </div>
    `;
    menuBtn.parentElement.appendChild(dropdown);
}

/**
 * Ferme tous les dropdowns de tweet ouverts
 */
function closeAllDropdowns() {
    document.querySelectorAll('.tweet-dropdown').forEach(d => d.remove());
}

/**
 * Supprime un tweet (API + DOM)
 * Anime la disparition puis retire l'élément
 * @param {string|number} tweetId - L'ID du tweet à supprimer
 */
async function deleteTweet(tweetId) {
    const tweetCard = document.querySelector(`[data-tweet-id="${tweetId}"]`);

    // Supprimer via l'API si connecté
    if (apiConnected) {
        try {
            await api.deleteTweet(tweetId);
            console.log(`✅ DELETE /tweets/${tweetId}`);
        } catch (err) {
            console.log('⚠️ DELETE échoué:', err.message);
            showToast('Erreur lors de la suppression');
            return;
        }
    }

    // Retirer du tableau local
    tweetsData = tweetsData.filter(t => t.id != tweetId);

    // Animer la suppression dans le DOM
    if (tweetCard) {
        tweetCard.style.transition = 'opacity 0.3s, max-height 0.3s, padding 0.3s';
        tweetCard.style.opacity = '0';
        tweetCard.style.maxHeight = '0';
        tweetCard.style.overflow = 'hidden';
        tweetCard.style.padding = '0 16px';
        setTimeout(() => tweetCard.remove(), 300);
    }

    showToast('Tweet supprimé');
    closeAllDropdowns();
}


// ==========================================
//  COMPOSITION DE TWEET — Zone inline (feed)
// ==========================================

/** Référence vers la zone de saisie inline */
const composeInput = document.getElementById('compose-input');

/** Bouton "Poster" de la zone inline */
const btnPosterCompose = document.getElementById('btn-poster-compose');

/**
 * Active/désactive le bouton "Poster" selon le contenu
 */
composeInput.addEventListener('input', () => {
    const hasText = composeInput.textContent.trim().length > 0;
    btnPosterCompose.disabled = !hasText;
    btnPosterCompose.classList.toggle('disabled', !hasText);
});

/**
 * Poster un tweet depuis la zone inline
 */
btnPosterCompose.addEventListener('click', async () => {
    await postTweet(composeInput);
    composeInput.textContent = '';
    btnPosterCompose.disabled = true;
    btnPosterCompose.classList.add('disabled');
});


// ==========================================
//  COMPOSITION DE TWEET — Modal
// ==========================================

/** Bouton "Poster" dans la sidebar (ouvre la modal) */
const btnPosterSidebar = document.getElementById('btn-poster-sidebar');

/** Zone de saisie dans la modal */
const modalComposeInput = document.getElementById('modal-compose-input');

/** Bouton "Poster" dans la modal */
const btnModalPoster = document.getElementById('btn-modal-poster');

/**
 * Ouvre la modal de composition depuis la sidebar
 */
btnPosterSidebar.addEventListener('click', () => {
    modalComposeInput.textContent = '';
    btnModalPoster.disabled = true;
    btnModalPoster.classList.add('disabled');
    openModal(modalPoster);
    // Focus automatique après l'animation d'ouverture
    setTimeout(() => modalComposeInput.focus(), 100);
});

/**
 * Active/désactive le bouton "Poster" de la modal
 */
modalComposeInput.addEventListener('input', () => {
    const hasText = modalComposeInput.textContent.trim().length > 0;
    btnModalPoster.disabled = !hasText;
    btnModalPoster.classList.toggle('disabled', !hasText);
});

/**
 * Poster un tweet depuis la modal
 */
btnModalPoster.addEventListener('click', async () => {
    await postTweet(modalComposeInput);
    modalComposeInput.textContent = '';
    closeModal(modalPoster);
});


// ==========================================
//  ENVOI D'UN TWEET — POST /tweets
// ==========================================

/**
 * Crée et publie un nouveau tweet
 * Envoie les données à l'API puis met à jour le DOM
 * @param {HTMLElement} inputEl - L'élément contenteditable contenant le texte
 */
async function postTweet(inputEl) {
    const content = inputEl.textContent.trim();
    if (!content || !currentUser) return;

    // Préparer les données conformes à l'API
    const tweetData = {
        userId: currentUser.id,
        content: content,
        media: [],
        likes: 0,
        retweets: 0,
        replies: [],
        createdAt: new Date().toISOString()
    };

    let savedTweet = tweetData;

    // Envoyer à l'API si connecté
    if (apiConnected) {
        try {
            savedTweet = await api.createTweet(tweetData);
            console.log('✅ POST /tweets — Tweet créé:', savedTweet.id);
        } catch (err) {
            console.log('⚠️ POST échoué:', err.message);
            // Fallback : ID local basé sur le timestamp
            savedTweet.id = Date.now();
        }
    } else {
        savedTweet.id = Date.now();
    }

    // S'assurer que l'utilisateur courant est dans le cache
    if (currentUser.id) {
        usersCache[currentUser.id] = currentUser;
    }

    // Ajouter au début du tableau local
    tweetsData.unshift(savedTweet);

    // Mettre à jour le DOM
    const container = document.getElementById('tweets-container');

    // Supprimer le message "aucun tweet" si présent
    const emptyMsg = container.querySelector('.feed-empty');
    if (emptyMsg) emptyMsg.remove();

    // Créer l'élément et l'ajouter en haut du feed avec animation
    const tweetEl = createTweetElement(savedTweet);
    tweetEl.style.animation = 'fadeIn 0.3s ease';
    container.prepend(tweetEl);

    showToast('Tweet publié !');
}
