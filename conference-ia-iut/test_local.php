<?php
require_once 'backend/config_local.php';
?>
<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tests - Conférence IA Local</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 20px auto;
            padding: 20px;
            background: #f5f5f5;
        }

        .test-section {
            background: white;
            padding: 20px;
            margin: 15px 0;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        h1 {
            color: #0066cc;
        }

        h2 {
            color: #333;
            border-bottom: 2px solid #0066cc;
            padding-bottom: 10px;
        }

        .success {
            background: #d4edda;
            color: #155724;
            padding: 10px;
            border-radius: 4px;
        }

        .error {
            background: #f8d7da;
            color: #721c24;
            padding: 10px;
            border-radius: 4px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }

        th,
        td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background: #0066cc;
            color: white;
        }

        .btn {
            display: inline-block;
            padding: 10px 20px;
            background: #0066cc;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 5px;
        }

        .btn:hover {
            background: #0052a3;
        }
    </style>
</head>

<body>
    <h1>🧪 Tests - Conférence IA Local</h1>

    <!-- Test connexion BDD -->
    <div class="test-section">
        <h2>1. Test Connexion Base de Données</h2>
        <?php
        try {
            $stmt = $pdo->query("SELECT DATABASE() as db_name, COUNT(*) as tables_count FROM information_schema.tables WHERE table_schema = DATABASE()");
            $result = $stmt->fetch();
            echo "<div class='success'>";
            echo "✅ Connexion réussie à la base : <strong>" . $result['db_name'] . "</strong><br>";
            echo "📊 Nombre de tables : " . $result['tables_count'];
            echo "</div>";
        } catch (Exception $e) {
            echo "<div class='error'>❌ Erreur : " . $e->getMessage() . "</div>";
        }
        ?>
    </div>

    <!-- Statistiques -->
    <div class="test-section">
        <h2>2. Statistiques</h2>
        <?php
        try {
            $stats = $pdo->query("
                SELECT 
                    (SELECT COUNT(*) FROM utilisateurs) as nb_users,
                    (SELECT COUNT(*) FROM utilisateurs WHERE role='admin') as nb_admins,
                    (SELECT COUNT(*) FROM utilisateurs WHERE role='participant') as nb_participants,
                    (SELECT COUNT(*) FROM utilisateurs WHERE role='conferencier') as nb_conferenciers,
                    (SELECT COUNT(*) FROM sessions_conference) as nb_sessions,
                    (SELECT COUNT(*) FROM inscriptions_sessions) as nb_inscriptions
            ")->fetch();

            echo "<table>";
            echo "<tr><th>Élément</th><th>Nombre</th></tr>";
            echo "<tr><td>Utilisateurs total</td><td>" . $stats['nb_users'] . "</td></tr>";
            echo "<tr><td>└─ Admins</td><td>" . $stats['nb_admins'] . "</td></tr>";
            echo "<tr><td>└─ Participants</td><td>" . $stats['nb_participants'] . "</td></tr>";
            echo "<tr><td>└─ Conférenciers</td><td>" . $stats['nb_conferenciers'] . "</td></tr>";
            echo "<tr><td>Sessions</td><td>" . $stats['nb_sessions'] . "</td></tr>";
            echo "<tr><td>Inscriptions</td><td>" . $stats['nb_inscriptions'] . "</td></tr>";
            echo "</table>";
        } catch (Exception $e) {
            echo "<div class='error'>❌ Erreur : " . $e->getMessage() . "</div>";
        }
        ?>
    </div>

    <!-- Liste des comptes -->
    <div class="test-section">
        <h2>3. Comptes de Test</h2>
        <?php
        try {
            $users = $pdo->query("SELECT id, nom, prenom, email, role, date_inscription FROM utilisateurs ORDER BY role, nom")->fetchAll();

            echo "<table>";
            echo "<tr><th>ID</th><th>Nom</th><th>Email</th><th>Rôle</th><th>Date inscription</th></tr>";
            foreach ($users as $user) {
                $role_color = $user['role'] == 'admin' ? '#dc2626' : ($user['role'] == 'conferencier' ? '#0066cc' : '#16a34a');
                echo "<tr>";
                echo "<td>" . $user['id'] . "</td>";
                echo "<td>" . $user['prenom'] . " " . $user['nom'] . "</td>";
                echo "<td>" . $user['email'] . "</td>";
                echo "<td style='color: $role_color; font-weight: bold;'>" . $user['role'] . "</td>";
                echo "<td>" . date('d/m/Y H:i', strtotime($user['date_inscription'])) . "</td>";
                echo "</tr>";
            }
            echo "</table>";

            echo "<div style='background: #dbeafe; padding: 15px; border-radius: 4px; margin-top: 15px;'>";
            echo "<strong>🔐 Identifiants de test :</strong><br>";
            echo "• Admin : <code>admin@iut-calais.fr</code> / <code>admin</code><br>";
            echo "• Participant : <code>jean.dupont@email.fr</code> / <code>admin</code><br>";
            echo "</div>";

        } catch (Exception $e) {
            echo "<div class='error'>❌ Erreur : " . $e->getMessage() . "</div>";
        }
        ?>
    </div>

    <!-- Sessions -->
    <div class="test-section">
        <h2>4. Sessions de la Conférence</h2>
        <?php
        try {
            $sessions = $pdo->query("
                SELECT s.*, COUNT(i.id) as nb_inscrits 
                FROM sessions_conference s
                LEFT JOIN inscriptions_sessions i ON s.id = i.session_id AND i.statut = 'inscrit'
                GROUP BY s.id
                ORDER BY s.date_session, s.heure_debut
            ")->fetchAll();

            echo "<table>";
            echo "<tr><th>Date</th><th>Horaire</th><th>Titre</th><th>Salle</th><th>Inscrits/Capacité</th></tr>";
            foreach ($sessions as $session) {
                $taux = round(($session['nb_inscrits'] / $session['capacite']) * 100);
                $color = $taux > 80 ? '#dc2626' : ($taux > 50 ? '#f59e0b' : '#16a34a');

                echo "<tr>";
                echo "<td>" . date('d/m/Y', strtotime($session['date_session'])) . "</td>";
                echo "<td>" . substr($session['heure_debut'], 0, 5) . " - " . substr($session['heure_fin'], 0, 5) . "</td>";
                echo "<td><strong>" . $session['titre'] . "</strong></td>";
                echo "<td>" . $session['salle'] . "</td>";
                echo "<td style='color: $color; font-weight: bold;'>" . $session['nb_inscrits'] . " / " . $session['capacite'] . " ($taux%)</td>";
                echo "</tr>";
            }
            echo "</table>";
        } catch (Exception $e) {
            echo "<div class='error'>❌ Erreur : " . $e->getMessage() . "</div>";
        }
        ?>
    </div>
    <!-- Actions -->
    <div class="test-section">
        <h2>5. Actions</h2>
        <a href="index.html" class="btn">🏠 Accueil du site</a>
        <a href="connexion.html" class="btn">🔐 Page de connexion</a>
        <a href="inscription.html" class="btn">📝 Page d'inscription</a>
        <a href="dashboard.html" class="btn">📊 Dashboard (admin uniquement)</a>
        <a href="generate_password.php" class="btn">🔒 Générer hash password</a>
    </div>
</body>

</html>