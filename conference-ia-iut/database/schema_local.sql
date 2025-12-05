-- ==========================================
-- BASE DE DONNÉES LOCALE - TESTS
-- Conférence IA IUT Calais
-- ==========================================

-- Supprimer et recréer la base
DROP DATABASE IF EXISTS conference_ia_local;
CREATE DATABASE conference_ia_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE conference_ia_local;

-- ==========================================
-- TABLE : utilisateurs
-- ==========================================

CREATE TABLE utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL COMMENT 'Hash du mot de passe (bcrypt)',
    telephone VARCHAR(20) NULL,
    etablissement VARCHAR(255) NULL,
    role ENUM('participant', 'admin', 'conferencier') DEFAULT 'participant',
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion TIMESTAMP NULL,
    actif TINYINT(1) DEFAULT 1,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_actif (actif)
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLE : sessions_conference
-- ==========================================

CREATE TABLE sessions_conference (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titre VARCHAR(255) NOT NULL,
    description TEXT,
    intervenant VARCHAR(255),
    date_session DATE NOT NULL,
    heure_debut TIME NOT NULL,
    heure_fin TIME NOT NULL,
    salle VARCHAR(100),
    capacite INT DEFAULT 150,
    places_restantes INT DEFAULT 150,
    statut ENUM('planifiee', 'en_cours', 'terminee', 'annulee') DEFAULT 'planifiee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date_session),
    INDEX idx_statut (statut)
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLE : inscriptions_sessions
-- ==========================================

CREATE TABLE inscriptions_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT NOT NULL,
    session_id INT NOT NULL,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('inscrit', 'present', 'absent', 'annule') DEFAULT 'inscrit',
    commentaire TEXT NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES sessions_conference(id) ON DELETE CASCADE,
    UNIQUE KEY unique_inscription (utilisateur_id, session_id),
    INDEX idx_statut (statut)
) ENGINE=INNODB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- DONNÉES DE TEST
-- ==========================================

-- Compte ADMIN (email: admin@iut-calais.fr / password: admin)
INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement, role) VALUES
('Admin', 'Système', 'admin@iut-calais.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321190600', 'IUT Calais', 'admin');

-- Compte TEST participant (email: test@test.fr / password: test123)
INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement, role) VALUES
('Test', 'Utilisateur', 'test@test.fr', '$2y$10$YourHashHereForTest123', '0612345678', 'Test Corp', 'participant');

-- Compte TEST conférencier (email: conf@test.fr / password: conf123)
INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement, role) VALUES
('Conférencier', 'Test', 'conf@test.fr', '$2y$10$AnotherHashForConf123', '0698765432', 'Université', 'conferencier');

-- Autres utilisateurs de test
INSERT INTO utilisateurs (nom, prenom, email, password, telephone, etablissement, role) VALUES
('Dupont', 'Jean', 'jean.dupont@email.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321111111', 'IUT Calais', 'participant'),
('Martin', 'Sophie', 'sophie.martin@email.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321222222', 'Université Lille', 'participant'),
('Bernard', 'Pierre', 'pierre.bernard@email.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321333333', 'Entreprise XYZ', 'participant'),
('Dubois', 'Marie', 'marie.dubois@email.fr', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0321444444', 'CNRS', 'conferencier');

-- Sessions de la conférence
INSERT INTO sessions_conference (titre, description, intervenant, date_session, heure_debut, heure_fin, salle, capacite, places_restantes, statut) VALUES
('Intelligence Artificielle et Société', 'Introduction aux enjeux éthiques et sociétaux de l''IA. Discussion sur l''impact de l''IA sur notre quotidien.', 'Dr. Marie Dubois', '2025-11-03', '09:00:00', '10:30:00', 'Amphi A', 100, 100, 'planifiee'),

('Machine Learning : Les fondamentaux', 'Concepts de base et applications pratiques du Machine Learning. Atelier hands-on avec Python.', 'Prof. Jean Durand', '2025-11-03', '11:00:00', '12:30:00', 'Salle B12', 50, 50, 'planifiee'),

('IA Générative et Créativité', 'Comment l''IA transforme la création de contenu. Démonstration de ChatGPT, DALL-E, Midjourney.', 'Sarah Chen', '2025-11-03', '14:00:00', '15:30:00', 'Amphi A', 100, 100, 'planifiee'),

('Pause Networking', 'Session informelle d''échange entre participants et intervenants.', NULL, '2025-11-03', '16:00:00', '17:00:00', 'Hall principal', 200, 200, 'planifiee'),

('Deep Learning avancé', 'Réseaux de neurones profonds et applications. CNN, RNN, Transformers.', 'Dr. Marc Lambert', '2025-11-04', '09:00:00', '10:30:00', 'Salle B12', 50, 50, 'planifiee'),

('IA et Cybersécurité', 'L''IA au service de la sécurité informatique. Détection d''intrusions et analyse comportementale.', 'Emma Rodriguez', '2025-11-04', '11:00:00', '12:30:00', 'Amphi A', 100, 100, 'planifiee'),

('Atelier : Créer son premier modèle IA', 'Workshop pratique : création d''un modèle de ML de A à Z. Apportez votre laptop !', 'Équipe IUT', '2025-11-04', '14:00:00', '17:00:00', 'Salle info C3', 30, 30, 'planifiee'),

('Vision par ordinateur', 'Reconnaissance d''images et détection d''objets. Applications pratiques.', 'Dr. Marie Dubois', '2025-11-05', '09:00:00', '10:30:00', 'Amphi A', 100, 100, 'planifiee'),

('IA et Santé', 'Applications de l''IA dans le domaine médical. Diagnostic assisté, imagerie médicale.', 'Prof. Thomas Martin', '2025-11-05', '11:00:00', '12:30:00', 'Salle B12', 50, 50, 'planifiee'),

('Éthique et IA', 'Débat sur les enjeux éthiques de l''intelligence artificielle.', 'Panel d''experts', '2025-11-05', '14:00:00', '16:00:00', 'Amphi A', 150, 150, 'planifiee'),

('Table ronde : L''avenir de l''IA', 'Discussion ouverte sur les perspectives et défis de l''IA.', 'Tous les intervenants', '2025-11-06', '09:00:00', '11:00:00', 'Amphi A', 200, 200, 'planifiee'),

('Clôture et remise des certificats', 'Bilan de la conférence et perspectives.', 'Comité d''organisation', '2025-11-06', '11:30:00', '12:30:00', 'Amphi A', 200, 200, 'planifiee');

-- Inscriptions de test
INSERT INTO inscriptions_sessions (utilisateur_id, session_id, statut) VALUES
(1, 1, 'inscrit'),  -- Admin inscrit à la première session
(2, 1, 'inscrit'),  -- Test user inscrit
(2, 2, 'inscrit'),
(3, 1, 'inscrit'),  -- Conférencier inscrit
(4, 2, 'inscrit'),
(4, 3, 'inscrit'),
(5, 1, 'inscrit'),
(5, 4, 'inscrit'),
(6, 2, 'inscrit'),
(6, 5, 'inscrit');

-- Mettre à jour les places restantes
UPDATE sessions_conference s
SET places_restantes = capacite - (
    SELECT COUNT(*) 
    FROM inscriptions_sessions i 
    WHERE i.session_id = s.id AND i.statut = 'inscrit'
);

-- ==========================================
-- VUES UTILES POUR LE DASHBOARD
-- ==========================================

-- Vue : Statistiques par session
CREATE VIEW stats_sessions AS
SELECT 
    s.id,
    s.titre,
    s.date_session,
    s.heure_debut,
    s.capacite,
    COUNT(i.id) AS nb_inscrits,
    s.places_restantes,
    ROUND((COUNT(i.id) / s.capacite * 100), 2) AS taux_remplissage
FROM sessions_conference s
LEFT JOIN inscriptions_sessions i ON s.id = i.session_id AND i.statut = 'inscrit'
GROUP BY s.id;

-- Vue : Profil utilisateur complet
CREATE VIEW profil_complet AS
SELECT 
    u.id,
    u.nom,
    u.prenom,
    u.email,
    u.telephone,
    u.etablissement,
    u.role,
    u.date_inscription,
    u.derniere_connexion,
    COUNT(i.id) AS nb_sessions,
    GROUP_CONCAT(s.titre SEPARATOR ', ') AS sessions_inscrites
FROM utilisateurs u
LEFT JOIN inscriptions_sessions i ON u.id = i.utilisateur_id AND i.statut = 'inscrit'
LEFT JOIN sessions_conference s ON i.session_id = s.id
GROUP BY u.id;

-- Vue : Dashboard admin stats
CREATE VIEW dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM utilisateurs WHERE role = 'participant') AS total_participants,
    (SELECT COUNT(*) FROM utilisateurs WHERE role = 'admin') AS total_admins,
    (SELECT COUNT(*) FROM utilisateurs WHERE role = 'conferencier') AS total_conferenciers,
    (SELECT COUNT(*) FROM sessions_conference) AS total_sessions,
    (SELECT COUNT(*) FROM inscriptions_sessions WHERE statut = 'inscrit') AS total_inscriptions,
    (SELECT COUNT(*) FROM utilisateurs WHERE DATE(date_inscription) = CURDATE()) AS nouveaux_aujourdhui,
    (SELECT COUNT(*) FROM utilisateurs WHERE DATE(date_inscription) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS nouveaux_7jours;

-- ==========================================
-- PROCÉDURES STOCKÉES
-- ==========================================

DELIMITER //

-- Procédure : Inscrire un utilisateur à une session
CREATE PROCEDURE inscrire_session(
    IN p_user_id INT,
    IN p_session_id INT
)
BEGIN
    DECLARE places INT;
    
    -- Vérifier les places disponibles
    SELECT places_restantes INTO places
    FROM sessions_conference
    WHERE id = p_session_id;
    
    IF places > 0 THEN
        -- Inscrire l'utilisateur
        INSERT INTO inscriptions_sessions (utilisateur_id, session_id)
        VALUES (p_user_id, p_session_id)
        ON DUPLICATE KEY UPDATE statut = 'inscrit';
        
        -- Mettre à jour les places
        UPDATE sessions_conference
        SET places_restantes = places_restantes - 1
        WHERE id = p_session_id;
        
        SELECT 'Inscription réussie' AS message;
    ELSE
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Plus de places disponibles';
    END IF;
END//

-- Procédure : Désinscrire un utilisateur
CREATE PROCEDURE desinscrire_session(
    IN p_user_id INT,
    IN p_session_id INT
)
BEGIN
    DELETE FROM inscriptions_sessions
    WHERE utilisateur_id = p_user_id AND session_id = p_session_id;
    
    UPDATE sessions_conference
    SET places_restantes = places_restantes + 1
    WHERE id = p_session_id;
    
    SELECT 'Désinscription réussie' AS message;
END//

DELIMITER ;

-- ==========================================
-- TRIGGERS
-- ==========================================

DELIMITER //

-- Trigger : Mettre à jour places_restantes après inscription
CREATE TRIGGER after_inscription_insert
AFTER INSERT ON inscriptions_sessions
FOR EACH ROW
BEGIN
    IF NEW.statut = 'inscrit' THEN
        UPDATE sessions_conference
        SET places_restantes = places_restantes - 1
        WHERE id = NEW.session_id;
    END IF;
END//

-- Trigger : Mettre à jour places_restantes après désinscription
CREATE TRIGGER after_inscription_delete
AFTER DELETE ON inscriptions_sessions
FOR EACH ROW
BEGIN
    IF OLD.statut = 'inscrit' THEN
        UPDATE sessions_conference
        SET places_restantes = places_restantes + 1
        WHERE id = OLD.session_id;
    END IF;
END//

DELIMITER ;

-- ==========================================
-- AFFICHAGE DES RÉSULTATS
-- ==========================================

SELECT '✅ Base de données locale créée avec succès !' AS Message;
SELECT '' AS '';
SELECT '📊 STATISTIQUES :' AS Info;
SELECT COUNT(*) AS 'Utilisateurs' FROM utilisateurs;
SELECT COUNT(*) AS 'Sessions' FROM sessions_conference;
SELECT COUNT(*) AS 'Inscriptions' FROM inscriptions_sessions;
SELECT '' AS '';
SELECT '🔐 COMPTES DE TEST :' AS Info;
SELECT CONCAT('👤 Admin: admin@iut-calais.fr / admin') AS Compte;
SELECT CONCAT('👤 Participant: test@test.fr / test123') AS Compte;
SELECT CONCAT('👤 Conférencier: conf@test.fr / conf123') AS Compte;