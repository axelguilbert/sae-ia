<?php
// ==========================================
// API REST - GESTION DES MEMBRES
// ==========================================

require_once 'config.php';

// Récupérer la méthode HTTP et les données
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

// Récupérer l'ID depuis l'URL si présent
$requestUri = $_SERVER['REQUEST_URI'];
preg_match('/\/api\.php\/(\d+)/', $requestUri, $matches);
$id = isset($matches[1]) ? (int) $matches[1] : null;

// ==========================================
// ROUTAGE DES REQUÊTES
// ==========================================

try {
    switch ($method) {
        case 'GET':
            if ($id) {
                getMemberById($pdo, $id);
            } else {
                getAllMembers($pdo);
            }
            break;

        case 'POST':
            addMember($pdo, $input);
            break;

        case 'PUT':
            if (!$id)
                sendError('ID manquant pour la mise à jour', 400);
            updateMember($pdo, $id, $input);
            break;

        case 'DELETE':
            if (!$id)
                sendError('ID manquant pour la suppression', 400);
            deleteMember($pdo, $id);
            break;

        default:
            sendError('Méthode non autorisée', 405);
    }
} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}

// ==========================================
// FONCTIONS CRUD
// ==========================================

/**
 * 📥 RÉCUPÉRER TOUS LES MEMBRES (SELECT)
 */
function getAllMembers($pdo)
{
    $stmt = $pdo->query('
        SELECT id, nom, contact, statut, entreprise, dateInscription, created_at, updated_at
        FROM membres
        ORDER BY dateInscription DESC
    ');

    $members = $stmt->fetchAll();
    sendResponse($members);
}

/**
 * 📥 RÉCUPÉRER UN MEMBRE PAR ID (SELECT)
 */
function getMemberById($pdo, $id)
{
    $stmt = $pdo->prepare('
        SELECT id, nom, contact, statut, entreprise, dateInscription, created_at, updated_at
        FROM membres
        WHERE id = ?
    ');

    $stmt->execute([$id]);
    $member = $stmt->fetch();

    if (!$member) {
        sendError('Membre non trouvé', 404);
    }

    sendResponse($member);
}

/**
 * ➕ AJOUTER UN MEMBRE (INSERT)
 */
function addMember($pdo, $data)
{
    // Validation des données
    if (empty($data['nom']) || empty($data['contact'])) {
        sendError('Nom et contact sont requis', 400);
    }

    // Valeurs par défaut
    $statut = $data['statut'] ?? 'Membre';
    $entreprise = $data['entreprise'] ?? null;
    $dateInscription = $data['dateInscription'] ?? date('Y-m-d');

    // Validation du statut
    $statutsValides = ['Admin', 'Membre', 'Conférencier'];
    if (!in_array($statut, $statutsValides)) {
        sendError('Statut invalide. Utilisez: Admin, Membre ou Conférencier', 400);
    }

    // Insertion dans la base de données
    $stmt = $pdo->prepare('
        INSERT INTO membres (nom, contact, statut, entreprise, dateInscription)
        VALUES (?, ?, ?, ?, ?)
    ');

    $stmt->execute([
        $data['nom'],
        $data['contact'],
        $statut,
        $entreprise,
        $dateInscription
    ]);

    // Récupérer le membre créé
    $newId = $pdo->lastInsertId();
    getMemberById($pdo, $newId);
}

/**
 * ✏️ MODIFIER UN MEMBRE (UPDATE)
 */
function updateMember($pdo, $id, $data)
{
    // Vérifier que le membre existe
    $stmt = $pdo->prepare('SELECT id FROM membres WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        sendError('Membre non trouvé', 404);
    }

    // Validation des données
    if (empty($data['nom']) || empty($data['contact'])) {
        sendError('Nom et contact sont requis', 400);
    }

    // Validation du statut
    $statutsValides = ['Admin', 'Membre', 'Conférencier'];
    if (isset($data['statut']) && !in_array($data['statut'], $statutsValides)) {
        sendError('Statut invalide. Utilisez: Admin, Membre ou Conférencier', 400);
    }

    // Mise à jour
    $stmt = $pdo->prepare('
        UPDATE membres
        SET nom = ?, contact = ?, statut = ?, entreprise = ?
        WHERE id = ?
    ');

    $stmt->execute([
        $data['nom'],
        $data['contact'],
        $data['statut'] ?? 'Membre',
        $data['entreprise'] ?? null,
        $id
    ]);

    // Retourner le membre mis à jour
    getMemberById($pdo, $id);
}

/**
 * 🗑️ SUPPRIMER UN MEMBRE (DELETE)
 */
function deleteMember($pdo, $id)
{
    // Vérifier que le membre existe
    $stmt = $pdo->prepare('SELECT id FROM membres WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        sendError('Membre non trouvé', 404);
    }

    // Suppression
    $stmt = $pdo->prepare('DELETE FROM membres WHERE id = ?');
    $stmt->execute([$id]);

    sendResponse([
        'success' => true,
        'message' => 'Membre supprimé avec succès',
        'id' => $id
    ]);
}
?>