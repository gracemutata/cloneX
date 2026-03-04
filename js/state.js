// =============================================
//  state.js — État global de l'application
//  Centralise toutes les variables partagées
//  entre les différents modules
// =============================================

/**
 * URL de base de l'API JSON Server
 * Le serveur doit être lancé avec : npm run server
 */
const API_URL = 'http://localhost:3000';

/**
 * Utilisateur actuellement connecté
 * null si personne n'est connecté
 * Contient : id, name, username, email, password, etc.
 */
let currentUser = null;

/**
 * Tableau des tweets chargés depuis l'API
 * Chaque tweet : { id, userId, content, media, likes, retweets, replies, createdAt, replyTo }
 */
let tweetsData = [];

/**
 * Cache des utilisateurs (clé = userId, valeur = objet user)
 * Permet de résoudre rapidement userId → nom, username, etc.
 * Évite de refaire un GET /users/:id à chaque tweet
 */
let usersCache = {};

/**
 * Indique si l'API JSON Server est accessible
 * Déterminé au démarrage par un health check
 */
let apiConnected = false;

/**
 * Interactions locales de l'utilisateur courant
 * JSON Server ne supporte pas les interactions par utilisateur nativement
 * On les stocke côté client : { [tweetId]: { liked, retweeted, bookmarked } }
 */
let localInteractions = {};

/**
 * Récupère l'état d'interaction pour un tweet donné
 * Crée un objet par défaut si aucun n'existe
 * @param {number|string} tweetId - L'ID du tweet
 * @returns {Object} { liked: boolean, retweeted: boolean, bookmarked: boolean }
 */
function getInteraction(tweetId) {
    if (!localInteractions[tweetId]) {
        localInteractions[tweetId] = { liked: false, retweeted: false, bookmarked: false };
    }
    return localInteractions[tweetId];
}
