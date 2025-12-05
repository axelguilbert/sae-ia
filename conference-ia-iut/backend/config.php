<?php
// ==========================================
// CONFIGURATION - CONFÉRENCE IA IUT CALAIS
// ==========================================

// Démarrer la session
session_start();

// Configuration de la connexion BDD
define('DB_HOST', 'localhost');
define('DB_NAME', 'conference_ia_iut');
define('DB_USER', 'root');              // ⚠️ Modifier selon votre config
define('DB_PASS', '');                  // ⚠️ Modifier selon votre config
define('DB_CHARSET', 'utf8mb4');

// Configuration du site
define('SITE_NAME', 'Conférence IA - IUT Calais');
define('SITE_URL', 'http://localhost/conference-ia-iut');

// Activer l'affichage des erreurs (désactiver en production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Headers CORS
header('Content-Type: text/html; charset=utf-8');

// ==========================================
// CONNEXION À LA BASE DE DONNÉES
// ==========================================

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    
} catch (PDOException $e) {
    die("Erreur de connexion à la base de données : " . $e->getMessage());
}

// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

/**
 * Vérifie si l'utilisateur est connecté
 */
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

/**
 * Vérifie si l'utilisateur est admin
 */
function isAdmin() {
    return isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
}

/**
 * Redirige vers une page
 */
function redirect($page) {
    header("Location: $page");
    exit();
}

/**
 * Protège une page (nécessite connexion)
 */
function requireLogin() {
    if (!isLoggedIn()) {
        redirect('connexion.html');
    }
}

/**
 * Protège une page admin
 */
function requireAdmin() {
    if (!isAdmin()) {
        redirect('index.html');
    }
}

/**
 * Échappe les données HTML
 */
function e($string) {
    return htmlspecialchars($string, ENT_QUOTES, 'UTF-8');
}
?>