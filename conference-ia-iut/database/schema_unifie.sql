-- ==========================================
-- TABLE : utilisateurs (pour connexion site)
-- ==========================================

CREATE TABLE utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL COMMENT 'Hash du mot de passe',
    telephone VARCHAR(20),
    etablissement VARCHAR(255),
    role ENUM('participant', 'admin', 'conferencier') DEFAULT 'participant',
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLE : sessions_conference
-- ==========================================

CREATE TABLE sessions_conference (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titre VARCHAR(255) NOT NULL,
    description TEXT,
    intervenant VARCHAR(255),
    date_session DATE,
    heure_debut TIME,
    heure_fin TIME,
    salle VARCHAR(100),
    capacite INT DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLE : inscriptions_sessions (relation utilisateurs ↔ sessions)
-- ==========================================

CREATE TABLE inscriptions_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT NOT NULL,
    session_id INT NOT NULL,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('inscrit', 'present', 'absent', 'annule') DEFAULT 'inscrit',
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES sessions_conference(id) ON DELETE CASCADE,
    UNIQUE KEY unique_inscription (utilisateur_id, session_id)
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- COMPTE ADMIN
-- ==========================================

INSERT INTO utilisateurs (nom, prenom, email, password, role) VALUES
('Admin', 'Système', 'admin@iut-calais.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- ==========================================
-- UTILISATEURS DE TEST
-- ==========================================

INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement, role) VALUES
('Dupont', 'Jean', 'jean.dupont@univ-littoral.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321190600', 'IUT Calais', 'participant'),
('Martin', 'Sophie', 'sophie.martin@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0612345678', 'Université de Lille', 'conferencier'),
('Bernard', 'Pierre', 'pierre.bernard@entreprise.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0698765432', 'TechCorp', 'participant');

-- ==========================================
-- SESSIONS DE LA CONFÉRENCE
-- ==========================================

INSERT INTO sessions_conference (titre, description, intervenant, date_session, heure_debut, heure_fin, salle, capacite) VALUES
('Intelligence Artificielle et Société', 'Introduction aux enjeux éthiques et sociétaux de l''IA', 'Dr. Marie Dubois', '2025-11-03', '09:00:00', '10:30:00', 'Amphi A', 100),
('Machine Learning : Les fondamentaux', 'Concepts de base et applications pratiques', 'Prof. Jean Durand', '2025-11-03', '11:00:00', '12:30:00', 'Salle B12', 50),
('IA Générative et Créativité', 'Comment l''IA transforme la création de contenu', 'Sarah Chen', '2025-11-03', '14:00:00', '15:30:00', 'Amphi A', 100),
('Deep Learning avancé', 'Réseaux de neurones profonds et applications', 'Dr. Marc Lambert', '2025-11-04', '09:00:00', '10:30:00', 'Salle B12', 50),
('IA et Cybersécurité', 'L''IA au service de la sécurité informatique', 'Emma Rodriguez', '2025-11-04', '11:00:00', '12:30:00', 'Amphi A', 100);

-- ==========================================
-- INSCRIPTIONS EXEMPLE
-- ==========================================

INSERT INTO inscriptions_sessions (utilisateur_id, session_id, statut) VALUES
(2, 1, 'inscrit'),
(2, 2, 'inscrit'),
(3, 1, 'inscrit'),
(3, 3, 'inscrit'),
(4, 2, 'inscrit');

-- ==========================================
-- VUES UTILES
-- ==========================================

-- Vue : Liste des participants par session
CREATE VIEW participants_par_session AS
SELECT 
    s.id AS session_id,
    s.titre AS session_titre,
    s.date_session,
    s.heure_debut,
    COUNT(i.id) AS nb_inscrits,
    s.capacite,
    (s.capacite - COUNT(i.id)) AS places_restantes
FROM sessions_conference s
LEFT JOIN inscriptions_sessions i ON s.id = i.session_id AND i.statut = 'inscrit'
GROUP BY s.id;

-- Vue : Profil complet utilisateur
CREATE VIEW profil_utilisateur_complet AS
SELECT 
    u.id,
    u.nom,
    u.prenom,
    u.email,
    u.role,
    u.etablissement,
    COUNT(i.id) AS nb_sessions_inscrites
FROM utilisateurs u
LEFT JOIN inscriptions_sessions i ON u.id = i.utilisateur_id
GROUP BY u.id;

-- ==========================================
-- FIN DU SCRIPT
-- ==========================================

SELECT 'Base de données unifiée créée avec succès !' AS Message;
SELECT COUNT(*) AS 'Utilisateurs' FROM utilisateurs;
SELECT COUNT(*) AS 'Sessions' FROM sessions_conference;
SELECT COUNT(*) AS 'Inscriptions' FROM inscriptions_sessions;
```