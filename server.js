const express = require('express');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'votre-super-cle-secrete'; // Doit être la même que dans le middleware

// Importation des middlewares et des routes
const authenticateToken = require('./middleware/authenticateToken');
const checkPermission = require('./middleware/checkPermission');
const clientsRouter = require('./routes/clients');
const adminRouter = require('./routes/admin');

app.use(express.json());

const data = JSON.parse(fs.readFileSync('./data/data.json'));
const users = data.users;

// Route de connexion (publique)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Email ou mot de passe invalide.' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token });
});

// Route publique
app.get('/api/public', (req, res) => {
  res.json({ message: 'Données publiques. Accès pour tous.' });
});

// Utilisation des routeurs protégés
app.use('/api/clients', authenticateToken, clientsRouter);
app.use('/api/admin', authenticateToken, adminRouter);

app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));