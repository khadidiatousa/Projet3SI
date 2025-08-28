# 🔐 Guide de test MFA avec Google Authenticator

## 📱 Méthode 1: Test avec Google Authenticator (Recommandée)

### Étape 1: Préparer l'environnement
```bash
# Terminal 1: Démarrer le serveur
npm start

# Terminal 2: Tester
```

### Étape 2: Se connecter et configurer MFA
```bash
# 1. Se connecter
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"khadsall@test.com","password":"12345678"}'

# Récupérer le token JWT de la réponse
```

### Étape 3: Générer le secret MFA
```bash
# Remplacer <TOKEN> par votre token JWT
curl -X POST http://localhost:3000/api/mfa/setup \
  -H "Authorization: Bearer <TOKEN>"

# Réponse exemple:
{
  "message": "Secret MFA généré. Scannez le QR code...",
  "secret": "NZTV25TVK5CD4ULYJN5XQ5B6EU3G4UJM",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "otpauthUrl": "otpauth://totp/RBAC-App%20(khadsall@test.com)..."
}
```

### Étape 4: Scanner avec Google Authenticator
1. **Télécharger Google Authenticator** sur votre smartphone
   - Android: Google Play Store
   - iOS: App Store

2. **Scanner le QR Code**
   - Copier le `qrCode` (data:image/png...) 
   - Le coller dans un navigateur pour l'afficher
   - Scanner avec Google Authenticator
   - OU utiliser directement l'`otpauthUrl`

3. **Ajouter manuellement** (alternative)
   - Nom du compte: RBAC-App (khadsall@test.com)
   - Clé: Le `secret` fourni
   - Type: Basé sur le temps

### Étape 5: Activer le MFA
```bash
# Récupérer le code 6 chiffres depuis Google Authenticator
# Exemple: 123456

curl -X POST http://localhost:3000/api/mfa/enable \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"secret":"<SECRET>","token":"123456"}'
```

### Étape 6: Tester l'accès sécurisé
```bash
# Test 1: Accès sans MFA (doit échouer)
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer <TOKEN>"

# Réponse attendue: {"message":"Token MFA requis.","requireMFA":true}

# Test 2: Accès avec MFA (doit réussir)
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-MFA-Token: 123456"

# Remplacer 123456 par le code actuel de Google Authenticator
```

## 🖥️ Méthode 2: Test avec PowerShell (Windows)

### Script PowerShell pour tester
```powershell
# Connexion
$loginBody = @{
    email = "khadsall@test.com"
    password = "12345678"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token
Write-Host "Token obtenu: $($token.Substring(0,20))..."

# Setup MFA
$headers = @{ Authorization = "Bearer $token" }
$mfaSetup = Invoke-RestMethod -Uri "http://localhost:3000/api/mfa/setup" -Method POST -Headers $headers
Write-Host "Secret MFA: $($mfaSetup.secret)"
Write-Host "Scannez ce QR code: $($mfaSetup.qrCode)"

# Attendre que l'utilisateur configure Google Authenticator
$mfaToken = Read-Host "Entrez le code de Google Authenticator (6 chiffres)"

# Activer MFA
$enableBody = @{
    secret = $mfaSetup.secret
    token = $mfaToken
} | ConvertTo-Json

$enableResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/mfa/enable" -Method POST -Headers $headers -Body $enableBody -ContentType "application/json"
Write-Host $enableResponse.message

# Tester accès avec MFA
$newMfaToken = Read-Host "Entrez un nouveau code MFA pour tester l'accès"
$mfaHeaders = @{
    Authorization = "Bearer $token"
    "X-MFA-Token" = $newMfaToken
}

$adminAccess = Invoke-RestMethod -Uri "http://localhost:3000/api/admin/users" -Method GET -Headers $mfaHeaders
Write-Host "Accès réussi: $($adminAccess.message)"
```

## 🧪 Méthode 3: Test automatisé (Le plus simple)

### Utiliser le script de test avancé
```bash
# Ce script simule Google Authenticator
node test_advanced_rbac.js
```

### Ou la démonstration interactive
```bash
# Demo interactive qui vous guide
npm run demo
```

## 🔧 Méthode 4: Test avec un outil MFA en ligne

### Utiliser un générateur TOTP en ligne
1. Allez sur https://totp.danhersam.com/ ou similar
2. Entrez le `secret` obtenu
3. Utilisez le code généré

## 📱 Méthode 5: Test avec une app alternative
- **Microsoft Authenticator**
- **Authy**
- **1Password** (fonction TOTP)

## ⚠️ Points importants à retenir

### Timing
- Les codes TOTP changent toutes les 30 secondes
- Fenêtre de validation: ±60 secondes pour compenser la latence

### Sécurité
- Chaque code ne peut être utilisé qu'une fois
- Le secret doit être gardé sécurisé

### Dépannage
```bash
# Vérifier si MFA est activé
curl -X POST http://localhost:3000/api/mfa/verify \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}'

# Désactiver MFA (nécessite un token MFA valide)
curl -X POST http://localhost:3000/api/mfa/disable \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-MFA-Token: 123456"
```

## 🎯 Résultat attendu
Après configuration, vous devriez voir dans Google Authenticator:
- **Nom**: RBAC-App (khadsall@test.com)
- **Code**: 6 chiffres qui change toutes les 30 secondes
- **Utilisation**: Ce code permet d'accéder aux routes admin
