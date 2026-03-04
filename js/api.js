const api = {
    /**
     * @returns {Promise<boolean>} true si le serveur répond
     */
    async checkConnection() {
        try {
            const res = await fetch(`${API_URL}/users`, {
                signal: AbortSignal.timeout(3000)
            });
            apiConnected = res.ok;
            return apiConnected;
        } catch {
            apiConnected = false;
            return false;
        }
    },
    /**
     * @returns {Promise<Array>} Liste des utilisateurs
     */
    async getUsers() {
        const res = await fetch(`${API_URL}/users`);
        return res.json();
    },

    /**
     * GET /users/:id — Récupère un utilisateur par son ID
     */
    async getUser(id) {
        const res = await fetch(`${API_URL}/users/${id}`);
        return res.json();
    },

    /**
     * POST /users — Crée un nouvel utilisateur (inscription)
     */
    async createUser(userData) {
        const res = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        if (!res.ok) throw new Error('Erreur création utilisateur');
        return res.json();
    },

    /**
     * Connexion — Recherche un utilisateur par email/username + password
     */
    async loginUser(identifier, password) {
        // Tentative 1 : recherche par email
        let res = await fetch(
            `${API_URL}/users?email=${encodeURIComponent(identifier)}&password=${encodeURIComponent(password)}`
        );
        let users = await res.json();
        if (users.length > 0) return users[0];

        // Tentative 2 : recherche par username
        res = await fetch(
            `${API_URL}/users?username=${encodeURIComponent(identifier)}&password=${encodeURIComponent(password)}`
        );
        users = await res.json();
        if (users.length > 0) return users[0];

        // Aucun utilisateur trouvé
        return null;
    },

    /**
     * GET /tweets — Récupère tous les tweets triés par date décroissante
   
     */
    async getTweets() {
        const res = await fetch(`${API_URL}/tweets?_sort=createdAt&_order=desc`);
        return res.json();
    },

    /**
     * GET /tweets?userId=X — Récupère les tweets d'un utilisateur spécifique
     */
    async getTweetsByUser(userId) {
        const res = await fetch(
            `${API_URL}/tweets?userId=${userId}&_sort=createdAt&_order=desc`
        );
        return res.json();
    },

    /**
     * POST /tweets — Crée un nouveau tweet
     */
    async createTweet(tweetData) {
        const res = await fetch(`${API_URL}/tweets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tweetData)
        });
        if (!res.ok) throw new Error('Erreur création tweet');
        return res.json();
    },

    /**
     * PATCH /tweets/:id — Met à jour partiellement un tweet
     
     */
    async updateTweet(id, data) {
        const res = await fetch(`${API_URL}/tweets/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Erreur mise à jour tweet');
        return res.json();
    },

    /**
     * DELETE /tweets/:id — Supprime un tweet
     */
    async deleteTweet(id) {
        const res = await fetch(`${API_URL}/tweets/${id}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Erreur suppression tweet');
        return true;
    }
};
