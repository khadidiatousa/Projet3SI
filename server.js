require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

// Importation des middlewares et des routes
const authenticateToken = require('./middleware/authenticateToken');
const checkPermission = require('./middleware/checkPermission');
const requireMFA = require('./middleware/requireMFA');
const clientsRouter = require('./routes/clients');
const adminRouter = require('./routes/admin');
const mfaManager = require('./services/mfaManager');

// Configuration de sécurité
app.use(helmet()); // Sécurise les headers HTTP

// Rate limiting pour les tentatives de connexion
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives maximum par IP
  message: {
    message: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting général pour les API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requêtes maximum par IP
  message: {
    message: 'Trop de requêtes. Réessayez dans 15 minutes.'
  }
});

app.use('/api/', apiLimiter);
app.use(express.json({ limit: '10mb' }));

// Fonction pour recharger les données
function loadData() {
  return JSON.parse(fs.readFileSync('./data/data.json'));
}

// Chargement initial des données
let data = loadData();
let users = data.users;

// Route de connexion (publique)
app.post('/api/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation des entrées
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }
    
    // Recharger les données pour avoir les infos MFA à jour
    const currentData = loadData();
    const user = currentData.users.find(u => u.email === email);
    
    if (!user) {
      return res.status(401).json({ message: 'Email ou mot de passe invalide.' });
    }
    
    // Vérification du mot de passe avec bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email ou mot de passe invalide.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ 
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled || false
      }
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ message: 'Erreur interne du serveur.' });
  }
});

// Route publique
app.get('/api/public', (req, res) => {
  res.json({ message: 'Données publiques. Accès pour tous.' });
});

// === Routes MFA ===

// Générer un secret MFA pour un utilisateur
app.post('/api/mfa/setup', authenticateToken, checkPermission('enable_mfa'), async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email;
    
    // Générer le secret MFA
    const mfaData = mfaManager.generateMFASecret(userEmail);
    const qrCode = await mfaManager.generateQRCode(mfaData.otpauthUrl);
    
    res.json({
      message: 'Secret MFA généré. Scannez le QR code avec votre app d\'authentification.',
      secret: mfaData.secret,
      qrCode: qrCode,
      otpauthUrl: mfaData.otpauthUrl
    });
  } catch (error) {
    console.error('Erreur setup MFA:', error);
    res.status(500).json({ message: 'Erreur lors de la configuration MFA.' });
  }
});

// Activer le MFA après vérification du premier token
app.post('/api/mfa/enable', authenticateToken, checkPermission('enable_mfa'), async (req, res) => {
  try {
    const { secret, token } = req.body;
    const userId = req.user.id;
    
    if (!secret || !token) {
      return res.status(400).json({ message: 'Secret et token requis.' });
    }
    
    // Vérifier le token avant d'activer
    const isValid = mfaManager.verifyTOTP(token, secret);
    
    if (!isValid) {
      return res.status(400).json({ message: 'Token invalide. MFA non activé.' });
    }
    
    // Activer le MFA
    await mfaManager.enableMFA(userId, secret);
    
    res.json({ message: 'MFA activé avec succès!' });
  } catch (error) {
    console.error('Erreur activation MFA:', error);
    res.status(500).json({ message: 'Erreur lors de l\'activation MFA.' });
  }
});

// Désactiver le MFA
app.post('/api/mfa/disable', authenticateToken, requireMFA, checkPermission('disable_mfa'), async (req, res) => {
  try {
    const userId = req.user.id;
    await mfaManager.disableMFA(userId);
    res.json({ message: 'MFA désactivé avec succès!' });
  } catch (error) {
    console.error('Erreur désactivation MFA:', error);
    res.status(500).json({ message: 'Erreur lors de la désactivation MFA.' });
  }
});

// Vérifier un token MFA
app.post('/api/mfa/verify', authenticateToken, (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;
    
    if (!token) {
      return res.status(400).json({ message: 'Token requis.' });
    }
    
    const userSecret = mfaManager.getUserMFASecret(userId);
    if (!userSecret) {
      return res.status(400).json({ message: 'MFA non configuré pour cet utilisateur.' });
    }
    
    const isValid = mfaManager.verifyTOTP(token, userSecret);
    
    if (isValid) {
      res.json({ message: 'Token MFA valide!', valid: true });
    } else {
      res.json({ message: 'Token MFA invalide.', valid: false });
    }
  } catch (error) {
    console.error('Erreur vérification MFA:', error);
    res.status(500).json({ message: 'Erreur lors de la vérification MFA.' });
  }
});

// Utilisation des routeurs protégés
app.use('/api/clients', authenticateToken, clientsRouter);
app.use('/api/admin', authenticateToken, adminRouter);

app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));