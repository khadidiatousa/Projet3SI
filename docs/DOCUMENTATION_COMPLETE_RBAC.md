# 📚 Documentation Complète - Système RBAC avec Authentification Multi-Facteurs

## 📖 Table des Matières
1. [Qu'est-ce que RBAC ?](#quest-ce-que-rbac)
2. [Fonctionnalités du Projet](#fonctionnalités-du-projet)
3. [Architecture du Projet](#architecture-du-projet)
4. [Technologies et Dépendances](#technologies-et-dépendances)
5. [Installation et Configuration](#installation-et-configuration)
6. [Structure du Projet](#structure-du-projet)
7. [Implémentation Détaillée](#implémentation-détaillée)
8. [Système de Permissions](#système-de-permissions)
9. [Authentification Multi-Facteurs (MFA)](#authentification-multi-facteurs-mfa)
10. [API Endpoints](#api-endpoints)
11. [Tests et Validation](#tests-et-validation)
12. [Sécurité Implémentée](#sécurité-implémentée)
13. [Utilisation Pratique](#utilisation-pratique)

---

## 🔐 Qu'est-ce que RBAC ?

**RBAC** (Role-Based Access Control) est un modèle de sécurité qui **contrôle l'accès aux ressources** en fonction des **rôles assignés aux utilisateurs**.

### 📋 Principe Fondamental :
```
Utilisateur → Rôle → Permissions → Ressources
```

### 🎯 Avantages du RBAC :
- **Sécurité renforcée** : Accès limité selon le rôle
- **Gestion simplifiée** : Attribution des permissions par rôles
- **Évolutivité** : Ajout facile de nouveaux rôles
- **Conformité** : Respect des politiques d'entreprise
- **Audit** : Traçabilité des accès

---

## ⚡ Fonctionnalités du Projet

### 🔑 **Authentification Sécurisée**
- Connexion par email/mot de passe
- Hachage des mots de passe avec **bcrypt**
- Tokens JWT sécurisés
- Session management

### 🛡️ **Contrôle d'Accès par Rôles**
- **3 rôles prédéfinis** : Administrateur, Service Client, Utilisateur Externe
- **Permissions granulaires** par rôle
- **Middleware d'autorisation** automatique
- **Vérification dynamique** des permissions

### 📱 **Authentification Multi-Facteurs (MFA)**
- **TOTP** (Time-based One-Time Password)
- Compatible **Google Authenticator**
- QR Code pour configuration facile
- Activation/désactivation par utilisateur

### 🔒 **Sécurité Avancée**
- Protection contre les attaques par force brute
- Headers de sécurité avec Helmet
- Rate limiting
- Validation des entrées

---

## 🏗️ Architecture du Projet

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │───▶│   API Express    │───▶│   Data Layer    │
│   (Client)      │    │   (server.js)    │    │   (data.json)   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   Middleware     │
                    │ - Auth JWT       │
                    │ - RBAC Check     │
                    │ - MFA Verify     │
                    └──────────────────┘
```

---

## 🛠️ Technologies et Dépendances

### 📦 **Dépendances Principales**
```json
{
  "express": "^5.1.0",           // Framework web Node.js
  "jsonwebtoken": "^9.0.2",     // Gestion des tokens JWT
  "bcrypt": "^6.0.0",           // Hachage des mots de passe
  "speakeasy": "^2.0.0",        // Génération TOTP pour MFA
  "helmet": "^8.1.0",           // Headers de sécurité HTTP
  "express-rate-limit": "^8.0.1", // Protection contre le spam
  "dotenv": "^17.2.1",          // Variables d'environnement
  "qrcode": "^1.5.4",           // Génération QR codes MFA
  "nodemailer": "^7.0.5",       // Envoi d'emails (futur)
  "axios": "^1.11.0"            // Client HTTP pour tests
}
```

### 🔧 **Technologies Utilisées**
- **Backend** : Node.js + Express.js
- **Base de données** : JSON File (facilement migratable vers MongoDB/PostgreSQL)
- **Authentification** : JWT (JSON Web Tokens)
- **MFA** : TOTP avec Speakeasy
- **Sécurité** : bcrypt, Helmet, Rate Limiting
- **Tests** : Scripts de test personnalisés

---

## 📥 Installation et Configuration

### 🚀 **1. Installation**
```bash
# Cloner le projet
git clone https://github.com/khadidiatousa/Projet3SI.git
cd Projet3SI

# Installer les dépendances
npm install

# Copier la configuration d'environnement
copy .env.example .env
```

### ⚙️ **2. Configuration Environnement (.env)**
```bash
# Variables de sécurité (OBLIGATOIRE)
JWT_SECRET=your-super-secret-jwt-key-here-change-this-in-production
NODE_ENV=development
PORT=3000

# Configuration MFA
MFA_SECRET=your-mfa-secret-key

# Configuration SMTP (optionnel)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 🏃‍♂️ **3. Démarrage**
```bash
# Démarrage du serveur
npm start
# ou
npm run dev

# Le serveur démarre sur http://localhost:3000
```

---

## 📁 Structure du Projet

```
Projet3SI/
├── 📄 server.js                 # Serveur principal Express
├── 📄 package.json              # Configuration npm et scripts
├── 📄 .env                      # Variables d'environnement (sécurisé)
├── 📄 README.md                 # Documentation générale
│
├── 📁 data/
│   └── 📄 data.json            # Base de données JSON (utilisateurs, rôles, permissions)
│
├── 📁 middleware/
│   ├── 📄 authenticateToken.js  # Middleware d'authentification JWT
│   └── 📄 checkPermission.js   # Middleware de vérification des permissions RBAC
│
├── 📁 routes/
│   ├── 📄 admin.js             # Routes administrateur (gestion utilisateurs)
│   └── 📄 clients.js           # Routes clients (données métier)
│
├── 📁 services/
│   └── 📄 mfaManager.js        # Service de gestion MFA (TOTP)
│
├── 📁 tests/
│   ├── 📄 test_basic_rbac.js   # Tests de base RBAC
│   ├── 📄 test_advanced_mfa.js # Tests avancés MFA
│   ├── 📄 run_all_tests.js     # Suite complète de tests
│   └── 📄 ... (8 fichiers de test)
│
└── 📁 docs/
    ├── 📄 API_DOCUMENTATION.md     # Documentation API
    ├── 📄 GUIDE_TEST_MFA.md       # Guide test MFA
    └── 📄 ... (7 fichiers de doc)
```

---

## 🔧 Implémentation Détaillée

### 🎯 **1. Serveur Principal (server.js)**
**Localisation** : `server.js` (racine)
**Rôle** : Point d'entrée de l'application

```javascript
// Configuration sécurisée
app.use(helmet());                    // Headers de sécurité
app.use(rateLimiter);                // Protection anti-spam
app.use(express.json({ limit: '10mb' })); // Limite des requêtes

// Routes d'authentification
POST /login         // Connexion utilisateur
POST /register      // Inscription (si activée)

// Routes MFA
POST /setup-mfa     // Configuration MFA
POST /enable-mfa    // Activation MFA
POST /disable-mfa   // Désactivation MFA
GET  /mfa-status    // Statut MFA utilisateur
```

### 🛡️ **2. Middleware d'Authentification (middleware/authenticateToken.js)**
**Rôle** : Vérification des tokens JWT sur toutes les routes protégées

```javascript
// Vérification automatique du token
- Extraction du token depuis le header Authorization
- Validation de la signature JWT
- Décodage des informations utilisateur
- Injection des données dans req.user
```

### 🔐 **3. Middleware RBAC (middleware/checkPermission.js)**
**Rôle** : Contrôle des permissions basé sur les rôles

```javascript
// Logique de vérification
- Récupération du rôle utilisateur
- Chargement des permissions du rôle
- Vérification de la permission requise
- Autorisation/Refus d'accès
```

### 📱 **4. Service MFA (services/mfaManager.js)**
**Rôle** : Gestion complète de l'authentification multi-facteurs

```javascript
// Fonctionnalités MFA
- Génération de secrets TOTP uniques
- Création de QR codes pour Google Authenticator
- Vérification des codes TOTP
- Gestion de l'activation/désactivation
```

---

## 👥 Système de Permissions

### 🏢 **Rôles Définis**

#### 🔴 **Administrateur**
**Permissions** :
- `read_all` : Lecture de toutes les données
- `write_all` : Écriture sur toutes les ressources
- `delete_all` : Suppression autorisée
- `manage_users` : Gestion des utilisateurs
- `read_client_data` : Accès aux données clients
- `update_client_data` : Modification données clients
- `enable_mfa` / `disable_mfa` : Gestion MFA

#### 🟡 **Service Client**
**Permissions** :
- `read_client_data` : Lecture des données clients
- `update_client_data` : Modification données clients
- `enable_mfa` : Activation de son MFA

#### 🟢 **Utilisateur Externe**
**Permissions** :
- `read_public_data` : Lecture des données publiques uniquement
- `enable_mfa` : Activation de son MFA

### 🎛️ **Configuration des Permissions (data/data.json)**
```json
{
  "roles": {
    "administrateur": [
      "read_all", "write_all", "delete_all", 
      "manage_users", "read_client_data", 
      "update_client_data", "enable_mfa", "disable_mfa"
    ],
    "service_client": [
      "read_client_data", "update_client_data", "enable_mfa"
    ],
    "utilisateur_externe": [
      "read_public_data", "enable_mfa"
    ]
  }
}
```

---

## 📱 Authentification Multi-Facteurs (MFA)

### 🔒 **Implémentation TOTP**
**Localisation** : `services/mfaManager.js`

### 📲 **Processus MFA**
1. **Setup** : Génération d'un secret unique par utilisateur
2. **QR Code** : Création du QR code pour Google Authenticator
3. **Activation** : Vérification du premier code TOTP
4. **Utilisation** : Vérification à chaque connexion (si activé)

### 🔑 **Endpoints MFA**
```javascript
POST /setup-mfa     // Génère le secret et le QR code
POST /enable-mfa    // Active le MFA après vérification
POST /disable-mfa   // Désactive le MFA
GET  /mfa-status    // Retourne le statut MFA de l'utilisateur
```

### 📱 **Configuration Google Authenticator**
1. Installer Google Authenticator sur téléphone
2. Scanner le QR code généré par `/setup-mfa`
3. Entrer le code à 6 chiffres pour activer
4. Utiliser l'app pour les connexions futures

---

## 🛣️ API Endpoints

### 🔓 **Routes Publiques**
```javascript
POST /login          // Connexion utilisateur
```

### 🔐 **Routes Authentifiées**
```javascript
// MFA Management
POST /setup-mfa      // Configuration MFA
POST /enable-mfa     // Activation MFA  
POST /disable-mfa    // Désactivation MFA
GET  /mfa-status     // Statut MFA

// Routes Admin (require: manage_users)
GET  /admin/users    // Liste des utilisateurs
POST /admin/users    // Créer un utilisateur
PUT  /admin/users/:id // Modifier un utilisateur
DELETE /admin/users/:id // Supprimer un utilisateur

// Routes Clients (require: read_client_data)
GET  /clients        // Données clients
PUT  /clients/:id    // Modifier client (require: update_client_data)
```

### 📄 **Format des Réponses**
```json
// Succès
{
  "success": true,
  "data": { ... },
  "message": "Opération réussie"
}

// Erreur
{
  "success": false,
  "error": "Message d'erreur détaillé",
  "code": "ERROR_CODE"
}
```

---

## 🧪 Tests et Validation

### 🎮 **Scripts de Test Disponibles**
```bash
npm test              # Test de base RBAC
npm run test:all      # Suite complète de tests
npm run test:advanced # Tests avancés MFA
npm run test:interactive # Tests interactifs MFA
npm run generate:mfa  # Génération clé test MFA
```

### 📁 **Fichiers de Test (tests/)**
- `test_basic_rbac.js` : Tests fondamentaux RBAC
- `test_advanced_mfa.js` : Tests MFA complets
- `test_mfa_interactive.js` : Tests MFA interactifs
- `run_all_tests.js` : Suite de tests automatisée
- `generate_test_mfa_key.js` : Génération de clés de test
- Et 3 autres fichiers de test spécialisés

### ✅ **Couverture des Tests**
- ✅ Authentification JWT
- ✅ Vérification des rôles
- ✅ Contrôle des permissions
- ✅ Fonctionnalités MFA
- ✅ Sécurité des endpoints
- ✅ Gestion d'erreurs

---

## 🛡️ Sécurité Implémentée

### 🔐 **Mesures de Sécurité**
1. **Mots de passe** : Hachés avec bcrypt (salt rounds: 12)
2. **JWT** : Tokens sécurisés avec expiration
3. **Rate Limiting** : Protection contre les attaques par force brute
4. **Headers HTTP** : Sécurisés avec Helmet
5. **MFA** : Authentification à deux facteurs
6. **Validation** : Contrôle des entrées utilisateur
7. **CORS** : Configuration stricte des origines
8. **Variables d'environnement** : Secrets externalisés

### ⚡ **Configuration Sécurité**
```javascript
// Rate Limiting (server.js)
windowMs: 15 * 60 * 1000,  // 15 minutes
max: 100                   // 100 requêtes max

// JWT Expiration
expiresIn: '24h'          // Token expire en 24h

// bcrypt Salt Rounds
saltRounds: 12            // Haute sécurité
```

---

## 💻 Utilisation Pratique

### 🚀 **1. Démarrage Rapide**
```bash
# Installation
npm install

# Configuration
cp .env.example .env
# Éditer .env avec vos valeurs

# Démarrage
npm start
```

### 🔑 **2. Première Connexion**
```bash
# Utilisateurs de test disponibles
Email: khadsall@test.com (Administrateur)
Email: khaddiop@test.com (Service Client)  
Email: adamniag@test.com (Utilisateur Externe)
Mot de passe: password123 (pour tous)
```

### 📱 **3. Configuration MFA**
```bash
# 1. Se connecter
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"khadsall@test.com","password":"password123"}'

# 2. Configurer MFA (avec token récupéré)
curl -X POST http://localhost:3000/setup-mfa \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Scanner QR code avec Google Authenticator
# 4. Activer avec code TOTP
curl -X POST http://localhost:3000/enable-mfa \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}'
```

### 🧪 **4. Tests Complets**
```bash
# Tests automatiques
npm run test:all

# Test interactif MFA
npm run test:interactive

# Génération de clé test
npm run generate:mfa
```

---

## 📈 Évolutions Possibles

### 🔮 **Améliorations Futures**
- Migration vers base de données (MongoDB/PostgreSQL)
- OAuth2 (Google, GitHub, Microsoft)
- Système de logging avancé
- Interface web d'administration
- API REST complète avec Swagger
- Webhooks et notifications
- Audit trail des actions utilisateur

### 🏗️ **Architecture Évolutive**
Le projet est conçu pour évoluer facilement :
- Structure modulaire
- Séparation des concerns
- Configuration externalisée
- Tests automatisés
- Documentation complète

---

## 📞 Support et Contribution

### 🐛 **Signaler un Bug**
Créer une issue sur le repository GitHub avec :
- Description du problème
- Étapes de reproduction
- Environnement (OS, Node version)

### 🤝 **Contribuer**
1. Fork du projet
2. Créer une branche feature
3. Committer les changements
4. Créer une Pull Request

---

## 📝 Conclusion

Ce projet implémente un **système RBAC complet et sécurisé** avec :
- ✅ **Authentification robuste** (JWT + bcrypt)
- ✅ **Contrôle d'accès granulaire** (3 rôles, 8 permissions)
- ✅ **MFA intégré** (TOTP + Google Authenticator)
- ✅ **Sécurité renforcée** (Rate limiting, Helmet, validation)
- ✅ **Tests complets** (8 suites de test)
- ✅ **Documentation exhaustive** (7 fichiers de doc)
- ✅ **Architecture évolutive** (modulaire et maintenable)

Le système est **prêt pour la production** avec quelques ajustements de configuration et peut servir de **base solide** pour des applications nécessitant un contrôle d'accès sophistiqué.

---
*Documentation générée le 28 août 2025 - Projet3SI v1.0.0*
