const fs = require('fs');
const path = require('path');

// Chargement des rôles depuis le fichier JSON
const roles = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/data.json'))).roles;

function checkPermission(permission) {
  return (req, res, next) => {
    const userRole = req.user.role;
    const userPermissions = roles[userRole] || [];
    
    if (userPermissions.includes(permission)) {
      next();
    } else {
      res.status(403).json({ message: 'Accès refusé. Permission insuffisante.' });
    }
  };
}

module.exports = checkPermission;