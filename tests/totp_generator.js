const speakeasy = require('speakeasy');
const fs = require('fs');

function generateTOTPCodes() {
    try {
        console.log('🔢 === GÉNÉRATEUR CODES TOTP EN TEMPS RÉEL ===\n');

        // Lire la configuration MFA sauvegardée
        let secret = null;
        
        if (fs.existsSync('./mfa_test_config.json')) {
            const config = JSON.parse(fs.readFileSync('./mfa_test_config.json', 'utf8'));
            secret = config.secret;
            console.log('📋 Configuration trouvée:', config.account);
            console.log('🔑 Secret chargé:', secret);
        } else {
            // Lire depuis data.json
            const data = JSON.parse(fs.readFileSync('./data/data.json', 'utf8'));
            const admin = data.users.find(u => u.email === 'khadsall@test.com');
            
            if (admin && admin.mfaSecret) {
                secret = admin.mfaSecret;
                console.log('📋 Secret récupéré depuis data.json');
                console.log('🔑 Secret:', secret);
            } else {
                console.log('❌ Aucun secret MFA trouvé');
                console.log('💡 Exécutez d\'abord: npm run generate:mfa');
                return;
            }
        }

        if (!secret) {
            console.log('❌ Aucun secret disponible');
            return;
        }

        console.log('\n🕐 GÉNÉRATION CODES TOTP...');
        console.log('═'.repeat(50));

        // Fonction pour générer et afficher les codes
        function displayCurrentCode() {
            const now = new Date();
            const code = speakeasy.totp({
                secret: secret,
                encoding: 'base32'
            });

            // Calculer le temps restant avant expiration
            const timeLeft = 30 - (Math.floor(now.getTime() / 1000) % 30);
            
            console.clear();
            console.log('🔢 === GÉNÉRATEUR CODES TOTP EN TEMPS RÉEL ===\n');
            console.log(`🕐 ${now.toLocaleTimeString()}`);
            console.log('═'.repeat(50));
            console.log(`🔑 CODE ACTUEL : ${code}`);
            console.log(`⏰ Expire dans : ${timeLeft} secondes`);
            console.log('═'.repeat(50));
            console.log('📱 Compte : RBAC-App (khadsall@test.com)');
            console.log(`🔐 Secret : ${secret}`);
            console.log('\n💡 Utilisez ce code pour tester l\'accès MFA');
            console.log('🛑 Appuyez sur Ctrl+C pour arrêter');
            console.log('\n🔧 COMMANDE TEST :');
            console.log('curl -X GET http://localhost:3000/api/admin/users \\');
            console.log('  -H "Authorization: Bearer [TOKEN]" \\');
            console.log(`  -H "X-MFA-Token: ${code}"`);
            
            // Barre de progression
            const progress = Math.floor((30 - timeLeft) / 30 * 20);
            const progressBar = '█'.repeat(progress) + '░'.repeat(20 - progress);
            console.log(`\n⏳ [${progressBar}] ${30 - timeLeft}/30s`);
        }

        // Afficher le code immédiatement
        displayCurrentCode();

        // Mettre à jour toutes les secondes
        const interval = setInterval(displayCurrentCode, 1000);

        // Gérer l'arrêt propre
        process.on('SIGINT', () => {
            clearInterval(interval);
            console.log('\n\n🛑 Générateur arrêté');
            console.log('👋 Au revoir !');
            process.exit(0);
        });

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
}

// Aide rapide
console.log('🎯 Ce générateur affiche les codes TOTP en temps réel');
console.log('📱 Comparable à Google Authenticator mais en ligne de commande\n');

generateTOTPCodes();
