// ==========================================
// APPLICATION PRINCIPALE - LOGIQUE MÉTIER
// ==========================================

// Variables globales
let members = [];
let editingId = null;

// ==========================================
// INITIALISATION
// ==========================================

/**
 * Initialise l'application au chargement de la page
 */
window.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initialisation du dashboard...');
    await loadMembers();
});

/**
 * Charge tous les membres depuis l'API
 */
async function loadMembers() {
    try {
        members = await getAllMembers();
        renderStats();
        renderTable();
        console.log(`✅ ${members.length} membre(s) chargé(s)`);
    } catch (error) {
        console.error('❌ Erreur lors du chargement:', error);
        alert('Erreur lors du chargement des membres');
    }
}

// ==========================================
// CALCULS STATISTIQUES
// ==========================================

/**
 * Calcule les statistiques du dashboard
 * @returns {Object} Statistiques calculées
 */
function calculateStats() {
    const now = new Date();
    
    // Membres ajoutés ce mois
    const thisMonth = members.filter(m => {
        const date = new Date(m.dateInscription);
        return date.getMonth() === now.getMonth() && 
               date.getFullYear() === now.getFullYear();
    }).length;

    // Membres ajoutés dans les 30 derniers jours
    const last30Days = members.filter(m => {
        const date = new Date(m.dateInscription);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return date >= thirtyDaysAgo;
    }).length;

    // Nombre d'entreprises uniques
    const enterprises = new Set(
        members
            .map(m => m.entreprise)
            .filter(e => e && e.trim() !== '')
    ).size;

    return {
        total: members.length,
        thisMonth,
        last30Days,
        enterprises
    };
}

// ==========================================
// AFFICHAGE - STATISTIQUES
// ==========================================

/**
 * Affiche les cartes de statistiques
 */
function renderStats() {
    const stats = calculateStats();
    const statsGrid = document.getElementById('statsGrid');
    
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-header">
                <p class="stat-title">Total membres</p>
                <div class="stat-icon icon-indigo">👥</div>
            </div>
            <p class="stat-value">${stats.total}</p>
            <p class="stat-subtitle">📊 ${stats.thisMonth} nouveaux</p>
        </div>
        <div class="stat-card">
            <div class="stat-header">
                <p class="stat-title">Ce mois</p>
                <div class="stat-icon icon-green">📈</div>
            </div>
            <p class="stat-value">${stats.thisMonth}</p>
        </div>
        <div class="stat-card">
            <div class="stat-header">
                <p class="stat-title">Nouveaux (30j)</p>
                <div class="stat-icon icon-purple">📈</div>
            </div>
            <p class="stat-value">${stats.last30Days}</p>
        </div>
        <div class="stat-card">
            <div class="stat-header">
                <p class="stat-title">Entreprises</p>
                <div class="stat-icon icon-yellow">🏢</div>
            </div>
            <p class="stat-value">${stats.enterprises}</p>
        </div>
    `;
}

// ==========================================
// AFFICHAGE - TABLEAU
// ==========================================

/**
 * Affiche le tableau des membres
 */
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    // Filtrer les membres selon la recherche
    const filtered = members.filter(m => 
        m.nom.toLowerCase().includes(searchTerm) ||
        m.contact.toLowerCase().includes(searchTerm) ||
        (m.entreprise && m.entreprise.toLowerCase().includes(searchTerm))
    );

    // Afficher message si aucun membre
    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <p>Aucun membre trouvé</p>
                    <span>Commencez par ajouter votre premier membre</span>
                </td>
            </tr>
        `;
        return;
    }

    // Générer les lignes du tableau
    tableBody.innerHTML = filtered.map(member => `
        <tr>
            <td class="member-name">${escapeHtml(member.nom)}</td>
            <td>${escapeHtml(member.contact)}</td>
            <td>
                <span class="status-badge status-${member.statut.toLowerCase().replace(' ', '-')}">
                    ${escapeHtml(member.statut)}
                </span>
            </td>
            <td>${member.entreprise ? escapeHtml(member.entreprise) : '-'}</td>
            <td>${member.dateInscription}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" onclick="editMember(${member.id})" title="Modifier">
                        ✏️
                    </button>
                    <button class="btn-icon btn-delete" onclick="handleDelete(${member.id})" title="Supprimer">
                        🗑️
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Échappe les caractères HTML pour éviter les injections XSS
 * @param {string} text - Texte à échapper
 * @returns {string} Texte sécurisé
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==========================================
// GESTION DU FORMULAIRE
// ==========================================

/**
 * Affiche le formulaire d'ajout d'un nouveau membre
 */

function showAddForm() {
    editingId = null;
    document.getElementById('formTitle').textContent = 'Nouveau membre';
    document.getElementById('btnSaveText').textContent = 'Ajouter';
    document.getElementById('inputNom').value = '';
    document.getElementById('inputContact').value = '';
    document.getElementById('inputStatut').value = 'Membre'; // ⚠️ MODIFIÉ : "Membre" par défaut
    document.getElementById('inputEntreprise').value = '';
    document.getElementById('formContainer').classList.add('active');
    document.getElementById('inputNom').focus();
}
/**
 * Affiche le formulaire de modification d'un membre
 * @param {number} id - ID du membre à modifier
 */
function editMember(id) {
    const member = members.find(m => m.id === id);
    if (!member) {
        alert('Membre non trouvé');
        return;
    }

    editingId = id;
    document.getElementById('formTitle').textContent = 'Modifier le membre';
    document.getElementById('btnSaveText').textContent = 'Mettre à jour';
    document.getElementById('inputNom').value = member.nom;
    document.getElementById('inputContact').value = member.contact;
    document.getElementById('inputStatut').value = member.statut;
    document.getElementById('inputEntreprise').value = member.entreprise || '';
    document.getElementById('formContainer').classList.add('active');
    document.getElementById('inputNom').focus();
}

/**
 * Sauvegarde le membre (ajout ou modification)
 */
async function saveMember() {
    // Récupérer les valeurs du formulaire
    const nom = document.getElementById('inputNom').value.trim();
    const contact = document.getElementById('inputContact').value.trim();
    const statut = document.getElementById('inputStatut').value;
    const entreprise = document.getElementById('inputEntreprise').value.trim();

    // Validation
    if (!nom || !contact) {
        alert('⚠️ Nom et contact sont requis');
        return;
    }

    const memberData = { nom, contact, statut, entreprise };

    try {
        if (editingId) {
            // Modification
            await updateMember(editingId, memberData);
            console.log('✅ Membre modifié:', editingId);
        } else {
            // Ajout
            await addMember(memberData);
            console.log('✅ Membre ajouté');
        }

        // Recharger et fermer
        await loadMembers();
        cancelForm();
    } catch (error) {
        console.error('❌ Erreur lors de la sauvegarde:', error);
        alert('Erreur lors de la sauvegarde du membre');
    }
}

/**
 * Annule et ferme le formulaire
 */
function cancelForm() {
    document.getElementById('formContainer').classList.remove('active');
    editingId = null;
}

// ==========================================
// SUPPRESSION
// ==========================================

/**
 * Gère la suppression d'un membre
 * @param {number} id - ID du membre à supprimer
 */
async function handleDelete(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;

    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${member.nom}" ?`)) {
        return;
    }

    try {
        await deleteMember(id);
        console.log('✅ Membre supprimé:', id);
        await loadMembers();
    } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression du membre');
    }
}

// ==========================================
// RECHERCHE
// ==========================================

/**
 * Filtre les membres selon le terme de recherche
 */
function filterMembers() {
    renderTable();
}

// ==========================================
// GESTION DES TOUCHES CLAVIER
// ==========================================

// Fermer le formulaire avec la touche Échap
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const formContainer = document.getElementById('formContainer');
        if (formContainer.classList.contains('active')) {
            cancelForm();
        }
    }
});

// Soumettre le formulaire avec Ctrl+Enter ou Cmd+Enter (Mac)
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const formContainer = document.getElementById('formContainer');
        if (formContainer.classList.contains('active')) {
            saveMember();
        }
    }
});

// ==========================================
// EXPORT DE DONNÉES (BONUS)
// ==========================================

/**
 * Exporte les membres en CSV
 */
function exportToCSV() {
    if (members.length === 0) {
        alert('Aucune donnée à exporter');
        return;
    }

    // Créer le contenu CSV
    const headers = ['ID', 'Nom', 'Contact', 'Statut', 'Entreprise', 'Date inscription'];
    const rows = members.map(m => [
        m.id,
        m.nom,
        m.contact,
        m.statut,
        m.entreprise || '',
        m.dateInscription
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    // Télécharger le fichier
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `membres_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('✅ Export CSV réussi');
}

// ==========================================
// UTILITAIRES
// ==========================================

/**
 * Formate une date au format français
 * @param {string} dateString - Date au format ISO
 * @returns {string} Date formatée (JJ/MM/AAAA)
 */
function formatDateFr(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

/**
 * Débounce une fonction (utile pour la recherche)
 * @param {Function} func - Fonction à débouncer
 * @param {number} wait - Délai d'attente en ms
 * @returns {Function} Fonction debouncée
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==========================================
// LOG DE DÉMARRAGE
// ==========================================

console.log(`
╔══════════════════════════════════════╗
║   📊 DASHBOARD GESTION MEMBRES      ║
║   Version: 1.0.0                     ║
║   Mode: ${API_CONFIG.useLocalStorage ? 'Local Storage' : 'SQL Database'}          ║
╚══════════════════════════════════════╝
`);