<?php
require_once 'config.php';

echo "<h1>Test de connexion</h1>";

try {
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM utilisateurs");
    $result = $stmt->fetch();
    echo "<p style='color: green;'>✅ Connexion réussie ! Nombre d'utilisateurs : " . $result['total'] . "</p>";

    // Afficher le compte admin
    $stmt = $pdo->query("SELECT email, role FROM utilisateurs WHERE role = 'admin'");
    $admin = $stmt->fetch();
    if ($admin) {
        echo "<p style='color: blue;'>✅ Compte admin trouvé : " . $admin['email'] . "</p>";
    } else {
        echo "<p style='color: red;'>❌ Aucun compte admin trouvé</p>";
    }

} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Erreur : " . $e->getMessage() . "</p>";
}
?>