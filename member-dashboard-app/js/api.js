// ==========================================
// 🔌 SERVICE API - CONNEXION BASE DE DONNÉES SQL
// ==========================================

// ⚠️ CONFIGURATION - MODIFIEZ ICI
const API_CONFIG = {
    baseUrl: 'https://votre-api.com/api', // ⚠️ Remplacez par votre URL backend
    useLocalStorage: true // ⚠️ Mettez false quand votre backend est prêt
};

// ==========================================
// FONCTIONS API POUR SQL
// ==========================================

/**
 * 📥 RÉCUPÉRER TOUS LES MEMBRES (SELECT * FROM membres)
 * @returns {Promise<Array>} Liste des membres
 */
async function getAllMembers() {
    if (API_CONFIG.useLocalStorage) {
        // VERSION LOCALE (stockage navigateur)
        try {
            const stored = localStorage.getItem('members-data');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Erreur localStorage:', error);
            return [];
        }
    } else {
        // ⚠️ VERSION SQL - Décommentez quand votre backend est prêt
        
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}/members`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': 'Bearer votre-token' // Si authentification requise
                }
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();
            return data; // Doit retourner un tableau de membres
        } catch (error) {
            console.error('Erreur getAllMembers:', error);
            throw error;
        }
        
    }
}

/**
 * ➕ AJOUTER UN MEMBRE (INSERT INTO membres)
 * @param {Object} memberData - Données du membre (nom, contact, statut, entreprise)
 * @returns {Promise<Object>} Le membre créé avec son ID
 */
async function addMember(memberData) {
    if (API_CONFIG.useLocalStorage) {
        // VERSION LOCALE
        try {
            const members = await getAllMembers();
            const newMember = {
                id: Date.now(),
                ...memberData,
                dateInscription: new Date().toISOString().split('T')[0]
            };
            members.push(newMember);
            localStorage.setItem('members-data', JSON.stringify(members));
            return newMember;
        } catch (error) {
            console.error('Erreur addMember:', error);
            throw error;
        }
    } else {
        // ⚠️ VERSION SQL
        
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}/members`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    nom: memberData.nom,
                    contact: memberData.contact,
                    statut: memberData.statut,
                    entreprise: memberData.entreprise,
                    dateInscription: new Date().toISOString().split('T')[0]
                })
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();
            return data; // Retourne le membre créé avec son ID depuis la BDD
        } catch (error) {
            console.error('Erreur addMember:', error);
            throw error;
        }
        
    }
}

/**
 * ✏️ MODIFIER UN MEMBRE (UPDATE membres SET ... WHERE id = ?)
 * @param {number} id - ID du membre à modifier
 * @param {Object} memberData - Nouvelles données du membre
 * @returns {Promise<Object>} Le membre mis à jour
 */
async function updateMember(id, memberData) {
    if (API_CONFIG.useLocalStorage) {
        // VERSION LOCALE
        try {
            const members = await getAllMembers();
            const index = members.findIndex(m => m.id === id);
            
            if (index === -1) {
                throw new Error('Membre non trouvé');
            }

            members[index] = { ...members[index], ...memberData };
            localStorage.setItem('members-data', JSON.stringify(members));
            return members[index];
        } catch (error) {
            console.error('Erreur updateMember:', error);
            throw error;
        }
    } else {
        // ⚠️ VERSION SQL
        
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}/members/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(memberData)
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();
            return data; // Retourne le membre mis à jour
        } catch (error) {
            console.error('Erreur updateMember:', error);
            throw error;
        }
        
    }
}

/**
 * 🗑️ SUPPRIMER UN MEMBRE (DELETE FROM membres WHERE id = ?)
 * @param {number} id - ID du membre à supprimer
 * @returns {Promise<Object>} Confirmation de suppression
 */
async function deleteMember(id) {
    if (API_CONFIG.useLocalStorage) {
        // VERSION LOCALE
        try {
            const members = await getAllMembers();
            const filtered = members.filter(m => m.id !== id);
            localStorage.setItem('members-data', JSON.stringify(filtered));
            return { success: true, id };
        } catch (error) {
            console.error('Erreur deleteMember:', error);
            throw error;
        }
    } else {
        // ⚠️ VERSION SQL
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}/members/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            return { success: true, id };
        } catch (error) {
            console.error('Erreur deleteMember:', error);
            throw error;
        }
        
    }
}

// ==========================================
// EXEMPLE DE STRUCTURE SQL À CRÉER
// ==========================================

/*
CREATE TABLE membres (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(255) NOT NULL,
    contact VARCHAR(255) NOT NULL,
    statut ENUM('Admin', 'Membre', 'Conférencier') DEFAULT 'Membre',
    entreprise VARCHAR(255),
    dateInscription DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
*/