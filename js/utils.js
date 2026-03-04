// =============================================
//  utils.js — Fonctions utilitaires
//  Helpers réutilisables dans toute l'application
//  Aucune dépendance externe
// =============================================


// ==========================================
//  FORMATAGE DES NOMBRES
// ==========================================

/**
 * Formate un nombre pour l'affichage compact (style Twitter)
 * Ex: 1500 → "1.5 k", 1200000 → "1.2 M"
 * @param {number} num - Le nombre à formater
 * @returns {string} Le nombre formaté
 */
function formatNumber(num) {
    if (num === undefined || num === null) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace('.0', '') + ' M';
    if (num >= 1000) return (num / 1000).toFixed(1).replace('.0', '') + ' k';
    return num.toString();
}


// ==========================================
//  FORMATAGE DU TEMPS RELATIF
// ==========================================

/**
 * Convertit une date ISO en temps relatif (style Twitter)
 * Ex: "à l'instant", "5 min", "3 h", "2 j", "15 janv."
 * @param {string} dateStr - La date en format ISO 8601
 * @returns {string} Le temps relatif formaté
 */
function timeAgo(dateStr) {
    if (!dateStr) return '';

    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000); // Différence en secondes

    // Moins d'une minute
    if (diff < 60) return 'à l\'instant';
    // Moins d'une heure
    if (diff < 3600) return Math.floor(diff / 60) + ' min';
    // Moins d'un jour
    if (diff < 86400) return Math.floor(diff / 3600) + ' h';
    // Moins d'un mois
    if (diff < 2592000) return Math.floor(diff / 86400) + ' j';

    // Plus d'un mois : afficher la date courte
    const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
        'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    return `${date.getDate()} ${months[date.getMonth()]}`;
}


// ==========================================
//  FORMATAGE DU TEXTE DES TWEETS
// ==========================================

/**
 * Formate le contenu d'un tweet pour l'affichage HTML
 * - Hashtags (#mot) → liens bleus cliquables
 * - Mentions (@user) → liens bleus cliquables
 * - Sauts de ligne → <br>
 * @param {string} text - Le texte brut du tweet
 * @returns {string} Le HTML formaté
 */
function formatTweetText(text) {
    if (!text) return '';

    // Transformer les hashtags en liens
    text = text.replace(/#(\w+)/g, '<a href="#" onclick="event.stopPropagation()">#$1</a>');

    // Transformer les mentions en liens
    text = text.replace(/@(\w+)/g, '<a href="#" onclick="event.stopPropagation()">@$1</a>');

    // Convertir les sauts de ligne
    text = text.replace(/\n/g, '<br>');

    return text;
}


// ==========================================
//  GÉNÉRATION DE COULEUR À PARTIR D'UNE CHAÎNE
// ==========================================

/**
 * Génère une couleur cohérente à partir d'un nom/username
 * Utilisé pour les avatars (chaque utilisateur a toujours la même couleur)
 * @param {string} str - La chaîne source (username, name, etc.)
 * @returns {string} Un code couleur hex (#RRGGBB)
 */
function stringToColor(str) {
    if (!str) return '#1d9bf0';

    // Calculer un hash simple à partir des caractères
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Palette de couleurs prédéfinies (harmonieuses)
    const colors = [
        '#1d9bf0', '#00ba7c', '#f91880', '#7856ff',
        '#ff7a00', '#0055a4', '#da291c', '#794bc4', '#17bf63'
    ];

    return colors[Math.abs(hash) % colors.length];
}


// ==========================================
//  TOAST / NOTIFICATION ÉPHÉMÈRE
// ==========================================

/**
 * Affiche un message toast en bas de l'écran
 * Disparaît automatiquement après 3 secondes
 * Un seul toast visible à la fois (le précédent est supprimé)
 * @param {string} message - Le texte à afficher
 */
function showToast(message) {
    // Supprimer le toast existant s'il y en a un
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    // Créer le nouvel élément toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    // Déclencher l'animation d'entrée (après le render)
    requestAnimationFrame(() => {
        toast.classList.add('visible');
    });

    // Programmer la disparition après 3 secondes
    setTimeout(() => {
        toast.classList.remove('visible');
        // Retirer du DOM après l'animation de sortie
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
