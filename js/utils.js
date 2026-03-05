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
/**
 * Convertit une date ISO en temps relatif (style Twitter)
 * Ex: "à l'instant", "5 min", "3 h", "2 j", "15 janv."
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
