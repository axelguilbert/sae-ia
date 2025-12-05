// ==========================================
// GESTION DU MENU HAMBURGER
// ==========================================

/**
 * Toggle le menu principal
 */
function toggleMenu() {
    const menu = document.getElementById('main-menu');
    const menuBtn = document.getElementById('menu-btn');
    
    menu.classList.toggle('active');
    menuBtn.classList.toggle('active');
    
    // Empêcher le scroll quand le menu est ouvert
    if (menu.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/**
 * Ferme le menu si on clique en dehors
 */
document.addEventListener('click', function(e) {
    const menu = document.getElementById('main-menu');
    const menuBtn = document.getElementById('menu-btn');
    
    if (menu && menu.classList.contains('active')) {
        if (!menu.contains(e.target) && !menuBtn.contains(e.target)) {
            toggleMenu();
        }
    }
});

/**
 * Ferme le menu quand on clique sur un lien
 */
document.querySelectorAll('.menu-links a').forEach(link => {
    link.addEventListener('click', function() {
        const menu = document.getElementById('main-menu');
        if (menu.classList.contains('active')) {
            toggleMenu();
        }
    });
});

/**
 * Toggle le menu du compte
 */
function toggleAccountMenu() {
    // Cette fonction sera gérée par auth.js
    // Pour l'instant, redirige vers connexion si pas connecté
    checkAuthAndRedirect();
}

/**
 * Vérifie l'authentification et redirige
 */
async function checkAuthAndRedirect() {
    try {
        const response = await fetch('backend/check_session.php');
        const data = await response.json();
        
        if (data.logged_in) {
            if (data.user.role === 'admin') {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'compte.html';
            }
        } else {
            window.location.href = 'connexion.html';
        }
    } catch (error) {
        console.error('Erreur vérification auth:', error);
        window.location.href = 'connexion.html';
    }
}

/**
 * Gestion responsive du menu
 */
window.addEventListener('resize', function() {
    const menu = document.getElementById('main-menu');
    if (window.innerWidth > 768 && menu.classList.contains('active')) {
        toggleMenu();
    }
});

console.log('✅ Menu.js chargé');