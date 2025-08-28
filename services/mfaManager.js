const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

class MFAManager {
    constructor() {
        this.dataPath = path.join(__dirname, '../data/data.json');
    }

    // Générer un secret MFA pour un utilisateur
    generateMFASecret(userEmail) {
        const secret = speakeasy.generateSecret({
            name: `RBAC-App (${userEmail})`,
            issuer: 'RBAC Security System',
            length: 32
        });

        return {
            secret: secret.base32,
            otpauthUrl: secret.otpauth_url
        };
    }

    // Générer le QR Code pour l'authentificator app
    async generateQRCode(otpauthUrl) {
        try {
            const qrCodeDataURL = await QRCode.toDataURL(otpauthUrl);
            return qrCodeDataURL;
        } catch (error) {
            throw new Error('Erreur lors de la génération du QR Code');
        }
    }

    // Vérifier un token TOTP
    verifyTOTP(token, secret) {
        return speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: token,
            window: 2 // Permet une marge de 60 secondes
        });
    }

    // Activer le MFA pour un utilisateur
    async enableMFA(userId, secret) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
            const userIndex = data.users.findIndex(u => u.id === userId);
            
            if (userIndex === -1) {
                throw new Error('Utilisateur non trouvé');
            }

            data.users[userIndex].mfaEnabled = true;
            data.users[userIndex].mfaSecret = secret;

            fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Désactiver le MFA pour un utilisateur
    async disableMFA(userId) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
            const userIndex = data.users.findIndex(u => u.id === userId);
            
            if (userIndex === -1) {
                throw new Error('Utilisateur non trouvé');
            }

            data.users[userIndex].mfaEnabled = false;
            data.users[userIndex].mfaSecret = null;

            fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Vérifier si un utilisateur a le MFA activé
    isUserMFAEnabled(userId) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
            const user = data.users.find(u => u.id === userId);
            return user ? user.mfaEnabled : false;
        } catch (error) {
            return false;
        }
    }

    // Obtenir le secret MFA d'un utilisateur
    getUserMFASecret(userId) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
            const user = data.users.find(u => u.id === userId);
            return user ? user.mfaSecret : null;
        } catch (error) {
            return null;
        }
    }
}

module.exports = new MFAManager();
