<?php
// ==========================================
// CONFIGURATION BASE DE DONNÉES
// ==========================================


// Utiliser la MÊME base de données que le site principal
define('DB_HOST', 'jrcandev.mysql.db');
define('DB_NAME', 'conference_ia_iut');  // ← Même nom !
define('DB_USER', 'jrcandev');
define('DB_PASS', 'VOTRE_MOT_DE_PASSE');


// Activer l'affichage des erreurs (désactiver en production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Headers CORS pour permettre les requêtes depuis le frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Gérer les requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ==========================================
// CONNEXION À LA BASE DE DONNÉES
// ==========================================

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'error' => true,
        'message' => 'Erreur de connexion à la base de données',
        'details' => $e->getMessage()
    ]);
    exit();
}

// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

/**
 * Envoie une réponse JSON
 */
function sendResponse($data, $statusCode = 200)
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Envoie une erreur JSON
 */
function sendError($message, $statusCode = 400)
{
    http_response_code($statusCode);
    echo json_encode([
        'error' => true,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);
    exit();
}
?>