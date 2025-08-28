# 🔐 Système RBAC Avancé - Guide Complet

## 📖 Vue d'ensemble

Ce projet implémente un système complet de **Contrôle d'Accès Basé sur les Rôles (RBAC)** avec :
- Authentification JWT sécurisée
- Authentification Multi-Facteur (MFA) TOTP
- Protection contre les attaques
- 3 niveaux de permissions

## 🚀 Démarrage rapide

### 1. Installation
```bash
npm install
```

### 2. Configuration
Copiez `.env.example` vers `.env` et configurez :
```bash
cp .env.example .env
```

### 3. Démarrage
```bash
npm start
```

### 4. Tests
```bash
# Tests de base RBAC
npm test

# Suite complète de tests
npm run test:all

# Tests avancés avec MFA
npm run test:advanced

# Tests interactifs
npm run test:interactive
```

## 👥 Utilisateurs de test

| Email | Mot de passe | Rôle | Permissions |
|-------|--------------|------|-------------|
| khadsall@test.com | 12345678 | **Administrateur** | Toutes + MFA obligatoire |
| khaddiop@test.com | 12345678 | **Service Client** | Données clients + MFA optionnel |
| adamniag@test.com | 12345678 | **Utilisateur Externe** | Lecture seule + MFA optionnel |

## 🔐 Authentification Multi-Facteur (MFA)

### Configuration MFA pour un utilisateur :

1. **Se connecter** et récupérer le token JWT
2. **Générer le secret MFA** :
   ```bash
   POST /api/mfa/setup
   Headers: Authorization: Bearer <token>
   ```
3. **Scanner le QR Code** avec Google Authenticator
4. **Activer le MFA** :
   ```bash
   POST /api/mfa/enable
   Body: { "secret": "<secret>", "token": "<6-digits>" }
   ```

### Utilisation avec MFA activé :

- Routes admin nécessitent le header : `X-MFA-Token: <6-digits>`
- Token valide pendant ~30 secondes (TOTP standard)

## 🛡️ Sécurité implémentée

### ✅ **Protection des mots de passe**
- Hashage bcrypt avec salt rounds = 12
- Pas de stockage en clair

### ✅ **Rate Limiting**
- Connexion : 5 tentatives / 15 minutes
- API générale : 100 requêtes / 15 minutes

### ✅ **Headers sécurisés (Helmet)**
- Protection XSS
- Prévention clickjacking
- Politique de contenu sécurisée

### ✅ **Validation des entrées**
- Sanitisation des données
- Vérification des types
- Limitation de taille

## 📚 API Endpoints

### 🔓 **Routes publiques**
```bash
GET  /api/public          # Données publiques
POST /api/login           # Connexion (rate limited)
```

### 🔒 **Routes protégées (JWT requis)**
```bash
GET  /api/clients         # Liste clients (service_client, admin)
POST /api/clients         # MAJ clients (service_client, admin)
```

### 🔐 **Routes MFA**
```bash
POST /api/mfa/setup       # Générer secret MFA
POST /api/mfa/enable      # Activer MFA
POST /api/mfa/disable     # Désactiver MFA (MFA requis!)
POST /api/mfa/verify      # Vérifier token MFA
```

### 👑 **Routes Admin (MFA obligatoire)**
```bash
GET /api/admin/users      # Gestion utilisateurs
GET /api/admin/stats      # Statistiques système
```

## 🎯 Exemple d'utilisation

### 1. Connexion simple
```javascript
const response = await axios.post('http://localhost:3000/api/login', {
  email: 'khadsall@test.com',
  password: '12345678'
});
const token = response.data.token;
```

### 2. Accès route protégée
```javascript
const data = await axios.get('http://localhost:3000/api/clients', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

### 3. Accès route admin avec MFA
```javascript
const adminData = await axios.get('http://localhost:3000/api/admin/users', {
  headers: { 
    'Authorization': `Bearer ${token}`,
    'X-MFA-Token': '123456'  // Token depuis Google Authenticator
  }
});
```

## 🔧 Architecture technique

### Middleware utilisés :
- `authenticateToken` : Vérification JWT
- `checkPermission` : Contrôle RBAC
- `requireMFA` : Validation MFA obligatoire
- `helmet` : Sécurisation headers
- `express-rate-limit` : Protection DoS

### Services :
- `mfaManager` : Gestion TOTP/QR codes
- `bcrypt` : Hashage mots de passe
- `jsonwebtoken` : Gestion JWT

## 📊 Monitoring et logs

Le système log automatiquement :
- Tentatives de connexion échouées
- Erreurs de vérification JWT
- Erreurs MFA
- Accès refusés

## 🚀 Production Ready

Pour déployer en production :

1. **Variables d'environnement** :
   - `JWT_SECRET` : Clé très complexe (256 bits)
   - `NODE_ENV=production`

2. **HTTPS obligatoire** en production

3. **Base de données** : Remplacer le fichier JSON

4. **Monitoring** : Logs centralisés recommandés

## ✅ Conformité spécifications

- [x] **RBAC complet** avec 3 rôles différenciés
- [x] **JWT sécurisé** avec expiration
- [x] **MFA robuste** (TOTP/Google Authenticator)  
- [x] **Protection sécuritaire** complète
- [x] **Prototype fonctionnel** avec démonstration

**Le système est 100% conforme aux spécifications demandées !** 🎉
