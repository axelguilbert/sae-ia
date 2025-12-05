<?php
// ==========================================
// CONFIGURATION LOCALE - TESTS
// ==========================================

session_start();

// ==========================================
// CONFIGURATION BDD LOCALE
// ==========================================

define('DB_HOST', 'localhost');           // ou '127.0.0.1'
define('DB_NAME', 'conference_ia_local'); // ← Nom de la BDD locale
define('DB_USER', 'root');                // Utilisateur MySQL local
define('DB_PASS', '');                    // Mot de passe (vide par défaut sur XAMPP/WAMP)
define('DB_CHARSET', 'utf8mb4');

// Configuration du site
define('SITE_NAME', 'Conférence IA - IUT Calais [LOCAL]');
define('SITE_URL', 'http://localhost/conference-ia-iut');

// ==========================================
// MODE DEBUG (actif en local)
// ==========================================

error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error_local.txt');

// ==========================================
// CONNEXION BDD
// ==========================================

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
    ];
    
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    
    // Message de confirmation en local
    if (php_sapi_name() !== 'cli') {
        // Ne pas afficher en mode CLI (ligne de commande)
        // echo "<!-- ✅ Connexion BDD locale réussie -->";
    }
    
} catch (PDOException $e) {
    die("
        <div style='font-family: Arial; padding: 20px; background: #fee2e2; color: #991b1b; border-radius: 8px; margin: 20px;'>
            <h2>❌ Erreur de connexion à la base de données locale</h2>
            <p><strong>Message:</strong> " . htmlspecialchars($e->getMessage()) . "</p>
            <hr>
            <h3>Vérifications à faire :</h3>
            <ol>
                <li>XAMPP/WAMP est démarré ?</li>
                <li>MySQL est actif ?</li>
                <li>La base 'conference_ia_local' existe ?</li>
                <li>Avez-vous importé schema_local.sql ?</li>
            </ol>
        </div>
    ");
}

// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function isAdmin() {
    return isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
}

function redirect($page) {
    header("Location: $page");
    exit();
}

function requireLogin() {
    if (!isLoggedIn()) {
        redirect('connexion.html');
    }
}

function requireAdmin() {
    if (!isAdmin()) {
        $_SESSION['error'] = "Accès refusé : vous devez être administrateur";
        redirect('index.html');
    }
}

function e($string) {
    return htmlspecialchars($string, ENT_QUOTES, 'UTF-8');
}

function logError($message) {
    error_log(date('[Y-m-d H:i:s] ') . $message . PHP_EOL, 3, __DIR__ . '/error_local.txt');
}

// Fonction de debug (uniquement en local)
function debug($var, $label = '') {
    echo "<pre style='background: #f3f4f6; padding: 15px; border-left: 4px solid #3b82f6; margin: 10px 0;'>";
    if ($label) echo "<strong>$label:</strong>\n";
    print_r($var);
    echo "</pre>";
}
?>