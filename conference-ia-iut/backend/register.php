<?php
// ==========================================
// INSCRIPTION UTILISATEUR
// ==========================================

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // Récupérer les données du formulaire
    $nom = trim($_POST['nom'] ?? '');
    $prenom = trim($_POST['prenom'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $password_confirm = $_POST['password_confirm'] ?? '';
    $telephone = trim($_POST['telephone'] ?? '');
    $etablissement = trim($_POST['etablissement'] ?? '');

    $errors = [];

    // Validation
    if (empty($nom)) {
        $errors[] = "Le nom est requis";
    }

    if (empty($prenom)) {
        $errors[] = "Le prénom est requis";
    }

    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Email invalide";
    }

    if (empty($password) || strlen($password) < 6) {
        $errors[] = "Le mot de passe doit contenir au moins 6 caractères";
    }

    if ($password !== $password_confirm) {
        $errors[] = "Les mots de passe ne correspondent pas";
    }

    // Vérifier si l'email existe déjà
    if (empty($errors)) {
        try {
            $stmt = $pdo->prepare("SELECT id FROM utilisateurs WHERE email = ?");
            $stmt->execute([$email]);

            if ($stmt->fetch()) {
                $errors[] = "Cet email est déjà utilisé";
            }
        } catch (PDOException $e) {
            error_log("Erreur vérification email: " . $e->getMessage());
            $errors[] = "Erreur lors de la vérification. Veuillez réessayer.";
        }
    }

    // Si pas d'erreurs, créer le compte
    if (empty($errors)) {
        try {
            $password_hash = password_hash($password, PASSWORD_DEFAULT);

            $stmt = $pdo->prepare("
                INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement)
                VALUES (?, ?, ?, ?, ?, ?)
            ");

            $stmt->execute([
                $nom,
                $prenom,
                $email,
                $password_hash,
                $telephone,
                $etablissement
            ]);

            // Connexion automatique après inscription
            $_SESSION['user_id'] = $pdo->lastInsertId();
            $_SESSION['nom'] = $nom;
            $_SESSION['prenom'] = $prenom;
            $_SESSION['email'] = $email;
            $_SESSION['role'] = 'participant';

            // ⚠️ REDIRECTION CORRECTE
            header("Location: ../index.html?success=inscription");
            exit();

        } catch (PDOException $e) {
            error_log("Erreur inscription: " . $e->getMessage());
            $errors[] = "Erreur lors de l'inscription : " . $e->getMessage();
        }
    }

    // Si des erreurs, afficher la page avec les erreurs
    if (!empty($errors)) {
        ?>
        <!DOCTYPE html>
        <html lang="fr">

        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Erreur d'inscription</title>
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
                <h1>❌ Erreur d'inscription</h1>
                <div class="error-list">
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?php echo htmlspecialchars($error); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
                <a href="../inscription.html" class="btn">← Retour à l'inscription</a>
            </div>
        </body>

        </html>
        <?php
        exit();
    }
}
?>