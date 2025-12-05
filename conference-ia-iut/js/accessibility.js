// ==========================================
// OUTILS D'ACCESSIBILITÉ
// ==========================================

let accessibilitySettings = {
    fontSize: 100,
    grayscale: false,
    highContrast: false,
    negativeContrast: false,
    lightBackground: false,
    underlineLinks: false,
    readableFont: false
};

/**
 * Toggle la barre d'accessibilité
 */
function toggleAccessibility() {
    const bar = document.getElementById('accessibility-bar');
    bar.classList.toggle('active');
}

/**
 * Ajuste la taille du texte
 */
function adjustFontSize(action) {
    if (action === 'increase') {
        accessibilitySettings.fontSize += 10;
        if (accessibilitySettings.fontSize > 150) accessibilitySettings.fontSize = 150;
    } else if (action === 'decrease') {
        accessibilitySettings.fontSize -= 10;
        if (accessibilitySettings.fontSize < 80) accessibilitySettings.fontSize = 80;
    }
    
    document.documentElement.style.fontSize = accessibilitySettings.fontSize + '%';
    saveAccessibilitySettings();
    showNotification(`Taille du texte: ${accessibilitySettings.fontSize}%`, 'info');
}

/**
 * Active/désactive les niveaux de gris
 */
function toggleGrayscale() {
    accessibilitySettings.grayscale = !accessibilitySettings.grayscale;
    
    if (accessibilitySettings.grayscale) {
        document.body.classList.add('grayscale');
        showNotification('✅ Niveaux de gris activés', 'success');
    } else {
        document.body.classList.remove('grayscale');
        showNotification('❌ Niveaux de gris désactivés', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Active/désactive le haut contraste
 */
function toggleHighContrast() {
    accessibilitySettings.highContrast = !accessibilitySettings.highContrast;
    
    if (accessibilitySettings.highContrast) {
        document.body.classList.add('high-contrast');
        showNotification('✅ Haut contraste activé', 'success');
    } else {
        document.body.classList.remove('high-contrast');
        showNotification('❌ Haut contraste désactivé', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Active/désactive le contraste négatif
 */
function toggleNegativeContrast() {
    accessibilitySettings.negativeContrast = !accessibilitySettings.negativeContrast;
    
    if (accessibilitySettings.negativeContrast) {
        document.body.classList.add('negative-contrast');
        showNotification('✅ Contraste négatif activé', 'success');
    } else {
        document.body.classList.remove('negative-contrast');
        showNotification('❌ Contraste négatif désactivé', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Active/désactive l'arrière-plan clair
 */
function toggleLightBackground() {
    accessibilitySettings.lightBackground = !accessibilitySettings.lightBackground;
    
    if (accessibilitySettings.lightBackground) {
        document.body.classList.add('light-background');
        showNotification('✅ Arrière-plan clair activé', 'success');
    } else {
        document.body.classList.remove('light-background');
        showNotification('❌ Arrière-plan clair désactivé', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Active/désactive les liens soulignés
 */
function toggleUnderlineLinks() {
    accessibilitySettings.underlineLinks = !accessibilitySettings.underlineLinks;
    
    if (accessibilitySettings.underlineLinks) {
        document.body.classList.add('underline-links');
        showNotification('✅ Liens soulignés activés', 'success');
    } else {
        document.body.classList.remove('underline-links');
        showNotification('❌ Liens soulignés désactivés', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Active/désactive la police lisible
 */
function toggleReadableFont() {
    accessibilitySettings.readableFont = !accessibilitySettings.readableFont;
    
    if (accessibilitySettings.readableFont) {
        document.body.classList.add('readable-font');
        showNotification('✅ Police lisible activée', 'success');
    } else {
        document.body.classList.remove('readable-font');
        showNotification('❌ Police lisible désactivée', 'info');
    }
    
    saveAccessibilitySettings();
}

/**
 * Réinitialise tous les paramètres d'accessibilité
 */
function resetAccessibility() {
    accessibilitySettings = {
        fontSize: 100,
        grayscale: false,
        highContrast: false,
        negativeContrast: false,
        lightBackground: false,
        underlineLinks: false,
        readableFont: false
    };
    
    document.documentElement.style.fontSize = '100%';
    document.body.classList.remove(
        'grayscale', 
        'high-contrast', 
        'negative-contrast', 
        'light-background', 
        'underline-links', 
        'readable-font'
    );
    
    localStorage.removeItem('accessibilitySettings');
    showNotification('↺ Paramètres d\'accessibilité réinitialisés', 'info');
}

/**
 * Sauvegarde les paramètres dans le localStorage
 */
function saveAccessibilitySettings() {
    localStorage.setItem('accessibilitySettings', JSON.stringify(accessibilitySettings));
}

/**
 * Charge les paramètres depuis le localStorage
 */
function loadAccessibilitySettings() {
    const saved = localStorage.getItem('accessibilitySettings');
    
    if (saved) {
        try {
            accessibilitySettings = JSON.parse(saved);
            
            // Appliquer les paramètres sauvegardés
            document.documentElement.style.fontSize = accessibilitySettings.fontSize + '%';
            
            if (accessibilitySettings.grayscale) document.body.classList.add('grayscale');
            if (accessibilitySettings.highContrast) document.body.classList.add('high-contrast');
            if (accessibilitySettings.negativeContrast) document.body.classList.add('negative-contrast');
            if (accessibilitySettings.lightBackground) document.body.classList.add('light-background');
            if (accessibilitySettings.underlineLinks) document.body.classList.add('underline-links');
            if (accessibilitySettings.readableFont) document.body.classList.add('readable-font');
            
        } catch (error) {
            console.error('Erreur chargement paramètres accessibilité:', error);
        }
    }
}

/**
 * Ferme la barre d'accessibilité si on clique en dehors
 */
document.addEventListener('click', function(e) {
    const bar = document.getElementById('accessibility-bar');
    const btn = document.getElementById('accessibility-btn');
    
    if (bar && bar.classList.contains('active')) {
        if (!bar.contains(e.target) && !btn.contains(e.target)) {
            bar.classList.remove('active');
        }
    }
});

/**
 * Gestion du clavier pour l'accessibilité
 */
document.addEventListener('keydown', function(e) {
    // Échap pour fermer les panneaux
    if (e.key === 'Escape') {
        const bar = document.getElementById('accessibility-bar');
        if (bar && bar.classList.contains('active')) {
            bar.classList.remove('active');
        }
    }
    
    // Ctrl + + pour augmenter le texte
    if (e.ctrlKey && e.key === '+') {
        e.preventDefault();
        adjustFontSize('increase');
    }
    
    // Ctrl + - pour diminuer le texte
    if (e.ctrlKey && e.key === '-') {
        e.preventDefault();
        adjustFontSize('decrease');
    }
    
    // Ctrl + 0 pour réinitialiser
    if (e.ctrlKey && e.key === '0') {
        e.preventDefault();
        resetAccessibility();
    }
});

// Charger les paramètres au démarrage
document.addEventListener('DOMContentLoaded', loadAccessibilitySettings);

console.log('✅ Accessibility.js chargé');