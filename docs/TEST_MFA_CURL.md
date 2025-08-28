# 🚀 Guide rapide - Test MFA avec cURL

## ⚡ Commandes rapides pour tester le MFA

### 🔧 Prérequis
```bash
# Terminal 1: Démarrer le serveur
npm start

# Terminal 2: Tests
```

### 📋 Étape 1: Connexion
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"khadsall@test.com","password":"12345678"}' \
  | jq '.'

# Récupérer le "token" de la réponse
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
```

### 📋 Étape 2: Générer secret MFA
```bash
curl -X POST http://localhost:3000/api/mfa/setup \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.'

# Noter le "secret" et "otpauthUrl"
export MFA_SECRET="NZTV25TVK5CD4ULY..."
```

### 📋 Étape 3: Scanner QR code
1. **Copier le qrCode** (data:image/png...) dans un navigateur
2. **Scanner avec Google Authenticator**
3. **Noter le code 6 chiffres** généré

### 📋 Étape 4: Activer MFA
```bash
# Remplacer 123456 par le code de Google Authenticator
curl -X POST http://localhost:3000/api/mfa/enable \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"secret\":\"$MFA_SECRET\",\"token\":\"123456\"}" \
  | jq '.'
```

### 📋 Étape 5: Tester accès sans MFA (doit échouer)
```bash
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.'

# Réponse attendue: {"message":"Token MFA requis.","requireMFA":true}
```

### 📋 Étape 6: Tester accès avec MFA (doit réussir)
```bash
# Nouveau code de Google Authenticator
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-MFA-Token: 654321" \
  | jq '.'

# Réponse attendue: {"message":"Gestion des utilisateurs...","mfaVerified":true}
```

### 📋 Étape 7: Tester statistiques avec MFA
```bash
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-MFA-Token: 789012" \
  | jq '.'
```

### 📋 Étape 8: Vérifier un token MFA
```bash
curl -X POST http://localhost:3000/api/mfa/verify \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}' \
  | jq '.'
```

### 📋 Étape 9: Désactiver MFA (optionnel)
```bash
curl -X POST http://localhost:3000/api/mfa/disable \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-MFA-Token: 456789" \
  | jq '.'
```

## 🔥 Script Bash complet automatisé

```bash
#!/bin/bash

echo "🔐 Test automatisé MFA"

# Connexion
echo "📋 1. Connexion..."
RESPONSE=$(curl -s -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"khadsall@test.com","password":"12345678"}')

TOKEN=$(echo $RESPONSE | jq -r '.token')
echo "✅ Token obtenu: ${TOKEN:0:20}..."

# Setup MFA
echo "📋 2. Configuration MFA..."
MFA_RESPONSE=$(curl -s -X POST http://localhost:3000/api/mfa/setup \
  -H "Authorization: Bearer $TOKEN")

SECRET=$(echo $MFA_RESPONSE | jq -r '.secret')
QRCODE=$(echo $MFA_RESPONSE | jq -r '.qrCode')

echo "✅ Secret MFA: $SECRET"
echo "📱 QR Code généré (copiez dans un navigateur):"
echo "$QRCODE"

echo ""
echo "🔍 Configurez Google Authenticator avec ce secret:"
echo "   Nom: RBAC-App (khadsall@test.com)"
echo "   Clé: $SECRET"
echo ""

read -p "🔢 Entrez le code Google Authenticator: " MFA_TOKEN

# Activation
echo "📋 3. Activation MFA..."
ENABLE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/mfa/enable \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"secret\":\"$SECRET\",\"token\":\"$MFA_TOKEN\"}")

echo "✅ $(echo $ENABLE_RESPONSE | jq -r '.message')"

# Test sans MFA
echo "📋 4. Test sans MFA (doit échouer)..."
ERROR_RESPONSE=$(curl -s -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN")

echo "⚠️  $(echo $ERROR_RESPONSE | jq -r '.message')"

# Test avec MFA
read -p "🔢 Entrez un nouveau code MFA: " NEW_MFA_TOKEN

echo "📋 5. Test avec MFA..."
SUCCESS_RESPONSE=$(curl -s -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-MFA-Token: $NEW_MFA_TOKEN")

echo "✅ $(echo $SUCCESS_RESPONSE | jq -r '.message')"

echo "🎉 Test MFA terminé !"
```

## 💡 Conseils de test

### ⏰ Timing important
- Les codes changent toutes les 30 secondes
- Utilisez le code actuel affiché
- Ne réutilisez pas un code déjà utilisé

### 🔍 Vérification des erreurs
```bash
# Si erreur "Token MFA requis"
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-MFA-Token: NOUVEAU_CODE"

# Si erreur "Token invalide"
# - Vérifiez que le code est correct
# - Attendez le prochain code (30s max)
# - Vérifiez que le MFA est bien activé
```

### 📱 Apps alternatives à Google Authenticator
- Microsoft Authenticator
- Authy
- 1Password
- Générateur TOTP en ligne

## 🎯 Résultats attendus

✅ **Succès** : Message avec `"mfaVerified": true`
❌ **Échec** : `"Token MFA requis"` ou `"Token invalide"`
