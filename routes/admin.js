const express = require('express');
const router = express.Router();
const checkPermission = require('../middleware/checkPermission');

// Route protégée pour la gestion des utilisateurs
router.get('/users', checkPermission('manage_users'), (req, res) => {
  res.json({ message: 'Gestion des utilisateurs. Accès accordé uniquement pour administrateur.' });
});

module.exports = router;