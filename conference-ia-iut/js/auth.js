// ==========================================
// GESTION DE L'AUTHENTIFICATION
// ==========================================

/**
 * Vérifie l'état de connexion au chargement de la page
 */
document.addEventListener('DOMContentLoaded', async function() {
    await checkAuthStatus();
});

/**
 * Vérifie le statut d'authentification
 */
async function checkAuthStatus() {
    try {
        const response = await fetch('backend/check_session.php');
        const data = await response.json();
        
        const authSection = document.getElementById('auth-section');
        const dashboardLink = document.getElementById('dashboard-link');
        
        if (data.logged_in) {
            // Utilisateur connecté
            const initiales = (data.user.prenom[0] + data.user.nom[0]).toUpperCase();
            
            authSection.innerHTML = `
                <div class="auth-info">
                    <div class="auth-avatar">${initiales}</div>
                    <div class="auth-details">
                        <h4>${data.user.prenom} ${data.user.nom}</h4>
                        <p>${data.user.email}</p>
                    </div>
                </div>
                <div class="auth-buttons">
                    <a href="compte.html" class="btn btn-secondary" style="flex: 1; text-align: center;">Mon compte</a>
                    <button onclick="logout()" class="btn btn-outline" style="flex: 1;">Déconnexion</button>
                </div>
            `;
            
            // Afficher le lien dashboard si admin
            if (data.user.role === 'admin' && dashboardLink) {
                dashboardLink.style.display = 'block';
            }
            
        } else {
            // Utilisateur non connecté
            authSection.innerHTML = `
                <div class="auth-buttons">
                    <a href="connexion.html" class="btn btn-primary" style="flex: 1; text-align: center;">Connexion</a>
                    <a href="inscription.html" class="btn btn-secondary" style="flex: 1; text-align: center;">Inscription</a>
                </div>
            `;
        }
        
    } catch (error) {
        console.error('Erreur lors de la vérification de la session:', error);
    }
}

/**
 * Déconnexion
 */
async function logout() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
        try {
            window.location.href = 'backend/logout.php';
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
            alert('Erreur lors de la déconnexion');
        }
    }
}

/**
 * Affiche les erreurs de formulaire
 */
function displayFormErrors() {
    // Cette fonction sera appelée sur les pages connexion.html et inscription.html
    const urlParams = new URLSearchParams(window.location.search);
    
    // Messages de succès
    if (urlParams.has('success')) {
        const successType = urlParams.get('success');
        let message = '';
        
        switch(successType) {
            case 'inscription':
                message = '✅ Inscription réussie ! Bienvenue.';
                break;
            case 'logout':
                message = '✅ Vous êtes maintenant déconnecté.';
                break;
        }
        
        if (message) {
            showNotification(message, 'success');
        }
    }
}

/**
 * Affiche une notification
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Animations pour les notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('✅ Auth.js chargé');