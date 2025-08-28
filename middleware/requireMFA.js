const mfaManager = require('../services/mfaManager');

function requireMFA(req, res, next) {
    const userId = req.user.id;
    
    // Vérifier si l'utilisateur a le MFA activé
    if (!mfaManager.isUserMFAEnabled(userId)) {
        return next(); // Passer si MFA non activé
    }
    
    // Vérifier si le token MFA est fourni
    const mfaToken = req.headers['x-mfa-token'];
    
    if (!mfaToken) {
        return res.status(401).json({ 
            message: 'Token MFA requis.',
            requireMFA: true 
        });
    }
    
    // Vérifier le token MFA
    const userSecret = mfaManager.getUserMFASecret(userId);
    if (!userSecret) {
        return res.status(500).json({ message: 'Erreur de configuration MFA.' });
    }
    
    const isValidToken = mfaManager.verifyTOTP(mfaToken, userSecret);
    
    if (!isValidToken) {
        return res.status(401).json({ 
            message: 'Token MFA invalide ou expiré.',
            requireMFA: true 
        });
    }
    
    next();
}

module.exports = requireMFA;
