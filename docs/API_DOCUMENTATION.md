# API Documentation - Système RBAC

## 🔐 Authentification

### POST /api/login
Authentifie un utilisateur et retourne un token JWT.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 🌐 Routes publiques

### GET /api/public
Accès libre pour tous les utilisateurs.

**Response:**
```json
{
  "message": "Données publiques. Accès pour tous."
}
```

## 🔒 Routes protégées

### GET /api/clients
Accès aux données clients (service_client, administrateur).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Liste des clients. Accès accordé pour service_client et administrateur."
}
```

### POST /api/clients
Mise à jour des données clients (service_client, administrateur).

**Headers:**
```
Authorization: Bearer <token>
```

### GET /api/admin/users
Gestion des utilisateurs (administrateur uniquement).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Gestion des utilisateurs. Accès accordé uniquement pour administrateur."
}
```

## 👥 Utilisateurs de test

| Email | Mot de passe | Rôle | Permissions |
|-------|--------------|------|-------------|
| khadsall@test.com | 12345678 | administrateur | Toutes |
| khaddiop@test.com | 12345678 | service_client | Données clients |
| adamniag@test.com | 12345678 | utilisateur_externe | Lecture seule |

## 🎯 Permissions disponibles

- `read_all` - Lecture complète
- `write_all` - Écriture complète  
- `delete_all` - Suppression complète
- `manage_users` - Gestion des utilisateurs
- `read_client_data` - Lecture données clients
- `update_client_data` - Mise à jour données clients
- `read_public_data` - Lecture données publiques

## 🚀 Utilisation

1. **Démarrer le serveur:**
   ```bash
   npm start
   ```

2. **Tester l'API:**
   ```bash
   npm test
   ```

3. **Se connecter:**
   ```bash
   curl -X POST http://localhost:3000/api/login \
        -H "Content-Type: application/json" \
        -d '{"email":"khadsall@test.com","password":"12345678"}'
   ```

4. **Accéder à une route protégée:**
   ```bash
   curl -H "Authorization: Bearer <token>" \
        http://localhost:3000/api/admin/users
   ```
