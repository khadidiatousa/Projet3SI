const express = require('express');
const router = express.Router();
const checkPermission = require('../middleware/checkPermission');
const requireMFA = require('../middleware/requireMFA');

// Route protégée pour la gestion des utilisateurs (avec MFA requis)
router.get('/users', requireMFA, checkPermission('manage_users'), (req, res) => {
  res.json({ 
    message: 'Gestion des utilisateurs. Accès accordé uniquement pour administrateur.',
    mfaVerified: true
  });
});

// Route pour obtenir les statistiques système (avec MFA requis)
router.get('/stats', requireMFA, checkPermission('read_all'), (req, res) => {
  res.json({
    message: 'Statistiques système.',
    stats: {
      totalUsers: 3,
      activeUsers: 2,
      securityLevel: 'High (MFA Enabled)'
    },
    mfaVerified: true
  });
});

module.exports = router;