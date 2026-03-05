const API_URL = 'http://localhost:3000';
let currentUser = null;
let tweetsData = [];
let usersCache = {};
let apiConnected = false;
let localInteractions = {};

/**
 * Récupère l'état d'interaction pour un tweet donné
 */
function getInteraction(tweetId) {
    if (!localInteractions[tweetId]) {
        localInteractions[tweetId] = { liked: false, retweeted: false, bookmarked: false };
    }
    return localInteractions[tweetId];
}
