const express = require('express');
const router = express.Router();
const checkPermission = require('../middleware/checkPermission');

// Route protégée pour lire les données clients
router.get('/', checkPermission('read_client_data'), (req, res) => {
  res.json({ message: 'Liste des clients. Accès accordé pour service_client et administrateur.' });
});

// Route protégée pour mettre à jour les données clients
router.post('/', checkPermission('update_client_data'), (req, res) => {
  res.json({ message: 'Données client mises à jour. Accès accordé pour service_client et administrateur.' });
});

module.exports = router;