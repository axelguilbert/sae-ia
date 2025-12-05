<?php
// ==========================================
// CONNEXION UTILISATEUR
// ==========================================

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    $errors = [];

    // Validation
    if (empty($email)) {
        $errors[] = "L'email est requis";
    }

    if (empty($password)) {
        $errors[] = "Le mot de passe est requis";
    }

    // Vérification des identifiants
    if (empty($errors)) {
        try {
            $stmt = $pdo->prepare("
                SELECT id, nom, prenom, email, password, role
                FROM utilisateurs
                WHERE email = ?
            ");

            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password'])) {
                // Connexion réussie
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['nom'] = $user['nom'];
                $_SESSION['prenom'] = $user['prenom'];
                $_SESSION['email'] = $user['email'];
                $_SESSION['role'] = $user['role'];

                // Mettre à jour la dernière connexion
                $stmt = $pdo->prepare("
                    UPDATE utilisateurs
                    SET derniere_connexion = NOW()
                    WHERE id = ?
                ");
                $stmt->execute([$user['id']]);

                // ⚠️ REDIRECTION CORRECTE
                if ($user['role'] === 'admin') {
                    header("Location: ../dashboard.html");
                } else {
                    header("Location: ../compte.html");
                }
                exit();

            } else {
                $errors[] = "Email ou mot de passe incorrect";
            }

        } catch (PDOException $e) {
            error_log("Erreur login: " . $e->getMessage());
            $errors[] = "Erreur lors de la connexion. Veuillez réessayer.";
        }
    }

    // Si erreur, afficher la page avec les erreurs
    if (!empty($errors)) {
        ?>
        <!DOCTYPE html>
        <html lang="fr">

        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Erreur de connexion</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    margin: 0;
                    padding: 20px;
                }

                .error-container {
                    background: white;
                    padding: 2rem;
                    border-radius: 1rem;
                    max-width: 500px;
                    width: 100%;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                }

                h1 {
                    color: #dc2626;
                    margin-bottom: 1rem;
                }

                .error-list {
                    background: #fee2e2;
                    color: #991b1b;
                    padding: 1rem;
                    border-radius: 0.5rem;
                    margin-bottom: 1rem;
                }

                .error-list ul {
                    margin: 0;
                    padding-left: 1.5rem;
                }

                .btn {
                    display: inline-block;
                    background: #0066cc;
                    color: white;
                    padding: 0.75rem 1.5rem;
                    border-radius: 0.5rem;
                    text-decoration: none;
                    font-weight: 600;
                }

                .btn:hover {
                    background: #0052a3;
                }
            </style>
        </head>

        <body>
            <div class="error-container">
                <h1>❌ Erreur de connexion</h1>
                <div class="error-list">
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?php echo htmlspecialchars($error); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
                <a href="../connexion.html" class="btn">← Retour à la connexion</a>
            </div>
        </body>

        </html>
        <?php
        exit();
    }
}
?>