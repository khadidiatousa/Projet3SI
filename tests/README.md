# 🧪 Guide de Tests - Système RBAC avec MFA

## 📋 Vue d'ensemble

Ce dossier contient tous les tests et outils de validation pour le système RBAC (Role-Based Access Control) avec authentification multi-facteur (MFA).

## 📁 Structure des tests

```
tests/
├── 📋 README.md                      # Ce guide
├── 🧪 test_basic_rbac.js            # Tests RBAC de base
├── 🔐 test_advanced_mfa.js          # Tests MFA avancés
├── 📱 test_mfa_interactive.js       # Test MFA interactif
├── 🔓 test_mfa_access.js           # Test d'accès avec MFA
├── 🔍 check_mfa_status.js          # Vérification statut MFA
├── 🎭 demo.js                       # Démonstration complète
├── 🔑 generate_test_mfa_key.js     # Générateur clé MFA
└── ⏰ totp_generator.js            # Générateur TOTP temps réel
```

## 🚀 Tests disponibles

### 1. 🧪 **Test RBAC de base** (`test_basic_rbac.js`)
**Objectif** : Valider le système de contrôle d'accès par rôles
```bash
# Depuis la racine du projet
npm test
# ou
node tests/test_basic_rbac.js
```

**Ce qui est testé** :
- ✅ Authentification des 3 rôles utilisateur
- ✅ Accès routes publiques
- ✅ Permissions administrateur
- ✅ Permissions service client  
- ✅ Restrictions utilisateur externe
- ✅ Contrôle d'accès différencié

**Durée** : ~5 secondes
**Prérequis** : Serveur démarré (`npm start`)

---

### 2. 🔐 **Test MFA avancé** (`test_advanced_mfa.js`)
**Objectif** : Validation complète du système MFA
```bash
# Depuis la racine du projet
npm run test:advanced
# ou
node tests/test_advanced_mfa.js
```

**Ce qui est testé** :
- ✅ Configuration automatique MFA
- ✅ Génération secrets TOTP
- ✅ Activation/désactivation MFA
- ✅ Validation codes 6 chiffres
- ✅ Protection routes critiques
- ✅ Accès avec tokens MFA

**Durée** : ~10 secondes
**Prérequis** : Serveur démarré

---

### 3. 📱 **Test MFA interactif** (`test_mfa_interactive.js`)
**Objectif** : Guide utilisateur pour configurer Google Authenticator
```bash
node tests/test_mfa_interactive.js
```

**Fonctionnalités** :
- 🔧 Guide pas à pas
- 📱 Instructions Google Authenticator
- 🔑 Saisie codes utilisateur
- ✅ Validation en temps réel

**Durée** : Variable (interaction utilisateur)
**Prérequis** : Smartphone avec Google Authenticator

---

### 4. 🔓 **Test accès MFA** (`test_mfa_access.js`)
**Objectif** : Tester l'accès avec MFA déjà configuré
```bash
node tests/test_mfa_access.js
```

**Scenario** :
- 🔐 Connexion utilisateur
- 🛡️ Tentative accès sans MFA (bloqué)
- ✅ Accès avec code MFA valide
- 📊 Test routes multiples

---

### 5. 🔍 **Vérification statut MFA** (`check_mfa_status.js`)
**Objectif** : Diagnostic du statut MFA
```bash
node tests/check_mfa_status.js
```

**Informations** :
- 👤 Statut utilisateur
- 🔐 MFA activé/désactivé
- 💾 État base de données
- 🧪 Test protection

---

### 6. 🎭 **Démonstration complète** (`demo.js`)
**Objectif** : Présentation interactive du système
```bash
node tests/demo.js
```

**Contenu** :
- 🎪 Démonstration guidée
- 📚 Explications détaillées
- 🔄 Tests automatisés
- 🎯 Scénarios complets

**Idéal pour** : Présentations clients/équipe

---

### 7. 🔑 **Générateur clé MFA** (`generate_test_mfa_key.js`)
**Objectif** : Créer nouvelle configuration MFA
```bash
node tests/generate_test_mfa_key.js
```

**Génère** :
- 🔐 Secret TOTP unique
- 📱 QR code pour scan
- 🔧 Configuration automatique
- 💾 Sauvegarde référence

---

### 8. ⏰ **Générateur TOTP** (`totp_generator.js`)
**Objectif** : Codes TOTP en temps réel (alternative Google Authenticator)
```bash
node tests/totp_generator.js
```

**Interface** :
- 🔢 Code actuel affiché
- ⏱️ Temps restant avant expiration
- 🔄 Mise à jour automatique
- 📊 Barre de progression

## 🎯 Scénarios de test recommandés

### 📋 **Test rapide (5 minutes)**
```bash
# 1. Test de base
npm test

# 2. Test MFA avancé  
npm run test:advanced
```

### 🔬 **Test complet (15 minutes)**
```bash
# 1. Vérification statut
node tests/check_mfa_status.js

# 2. Tests de base
npm test

# 3. Génération nouvelle clé
node tests/generate_test_mfa_key.js

# 4. Test MFA interactif
node tests/test_mfa_interactive.js

# 5. Démonstration
node tests/demo.js
```

### 🎭 **Test présentation (30 minutes)**
```bash
# Démonstration complète avec explications
node tests/demo.js
```

## 🛠️ Configuration requise

### 📋 **Prérequis système**
- ✅ Node.js (v14+)
- ✅ npm
- ✅ Serveur RBAC démarré (`npm start`)

### 📱 **Pour tests MFA**
- ✅ Smartphone
- ✅ Google Authenticator (ou équivalent)
- ✅ Connexion internet

### 🔧 **Variables d'environnement**
```bash
# Fichier .env requis
JWT_SECRET=your-secret-key
NODE_ENV=development
PORT=3000
```

## 🐛 Dépannage

### ❌ **Erreur : "ECONNREFUSED"**
```bash
# Solution : Démarrer le serveur
npm start
```

### ❌ **Erreur : "Token MFA invalide"**
```bash
# Solutions :
# 1. Vérifier synchronisation horloge
# 2. Utiliser code actuel (pas expiré)
# 3. Regénérer secret MFA
node tests/generate_test_mfa_key.js
```

### ❌ **Erreur : "Module not found"**
```bash
# Solution : Installer dépendances
npm install
```

## 📊 Résultats attendus

### ✅ **Tests réussis**
- Messages verts avec ✅
- Codes de retour 200
- Tokens JWT valides
- MFA fonctionnel

### ❌ **Tests échoués**
- Messages rouges avec ❌
- Codes d'erreur HTTP
- Messages d'erreur explicites

## 📈 Métriques de qualité

- **Couverture** : 100% des endpoints
- **Rôles testés** : 3/3 (admin, service_client, externe)
- **Sécurité** : MFA + JWT + RBAC
- **Performance** : < 10s par test suite

## 🎯 Utilisation recommandée

### 👨‍💻 **Développement**
```bash
npm test                    # Tests rapides
node tests/check_mfa_status.js  # Diagnostic
```

### 🎭 **Démonstration**
```bash
node tests/demo.js          # Présentation complète
```

### 🔧 **Debug**
```bash
node tests/totp_generator.js    # Codes temps réel
node tests/test_mfa_access.js   # Test ciblé
```

## 📚 Documentation associée

- `../README.md` - Guide principal
- `../API_DOCUMENTATION.md` - Documentation API
- `../server.js` - Code source principal

---

**🎉 Tous les tests sont conçus pour être autonomes et robustes !**

Pour questions ou problèmes : Consultez la documentation API ou les logs serveur.
