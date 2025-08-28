const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const axios = require('axios');

async function generateTestMFAKey() {
    try {
        console.log('🔑 === GÉNÉRATION CLÉ DE TEST AUTHENTICATOR ===\n');

        // Connexion pour obtenir le token
        console.log('🔐 Connexion administrateur...');
        const loginResponse = await axios.post('http://localhost:3000/api/login', {
            email: 'khadsall@test.com',
            password: '12345678'
        });

        const token = loginResponse.data.token;
        console.log('✅ Connexion réussie');

        // Générer un nouveau secret MFA
        console.log('\n🔧 Génération nouvelle clé MFA...');
        const mfaSetupResponse = await axios.post('http://localhost:3000/api/mfa/setup', {}, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const secret = mfaSetupResponse.data.secret;
        const otpauthUrl = mfaSetupResponse.data.otpauthUrl;

        console.log('✅ Nouvelle clé générée !');
        console.log('═'.repeat(60));
        console.log('📱 CONFIGURATION GOOGLE AUTHENTICATOR');
        console.log('═'.repeat(60));
        console.log(`🏷️  Nom du compte : RBAC-App (khadsall@test.com)`);
        console.log(`🔑 Clé secrète    : ${secret}`);
        console.log(`⏱️  Type          : Basé sur le temps (TOTP)`);
        console.log('═'.repeat(60));

        // Générer un code de test immédiatement
        console.log('\n🧪 GÉNÉRATION CODE DE TEST...');
        const testCode1 = speakeasy.totp({
            secret: secret,
            encoding: 'base32'
        });

        console.log(`🔢 Code de test actuel : ${testCode1}`);
        console.log('⏰ Ce code expire dans ~30 secondes');

        // Activer le MFA avec ce code
        console.log('\n🔄 Activation automatique du MFA...');
        try {
            const enableResponse = await axios.post('http://localhost:3000/api/mfa/enable', {
                secret: secret,
                token: testCode1
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            console.log('✅', enableResponse.data.message);

            // Générer quelques codes supplémentaires pour les tests
            console.log('\n📋 CODES DE TEST SUPPLÉMENTAIRES :');
            console.log('(Utilisez ces codes dans les 30-60 prochaines secondes)');
            
            setTimeout(() => {
                const testCode2 = speakeasy.totp({
                    secret: secret,
                    encoding: 'base32'
                });
                console.log(`🔢 Code suivant : ${testCode2}`);
            }, 30000);

            setTimeout(() => {
                const testCode3 = speakeasy.totp({
                    secret: secret,
                    encoding: 'base32'
                });
                console.log(`🔢 Code suivant : ${testCode3}`);
            }, 60000);

            // Instructions de test
            console.log('\n🎯 INSTRUCTIONS DE TEST :');
            console.log('1. Configurez Google Authenticator avec la clé ci-dessus');
            console.log('2. Ou utilisez les codes générés automatiquement');
            console.log('3. Testez avec cette commande :');
            console.log('   curl -X GET http://localhost:3000/api/admin/users \\');
            console.log(`   -H "Authorization: Bearer ${token.substring(0, 20)}..." \\`);
            console.log('   -H "X-MFA-Token: [CODE_6_CHIFFRES]"');

            // Test automatique
            console.log('\n🤖 TEST AUTOMATIQUE...');
            
            setTimeout(async () => {
                try {
                    const autoTestCode = speakeasy.totp({
                        secret: secret,
                        encoding: 'base32'
                    });
                    
                    console.log(`\n🔄 Test automatique avec code : ${autoTestCode}`);
                    
                    const testResponse = await axios.get('http://localhost:3000/api/admin/users', {
                        headers: { 
                            'Authorization': `Bearer ${token}`,
                            'X-MFA-Token': autoTestCode
                        }
                    });
                    
                    console.log('🎉 TEST RÉUSSI :', testResponse.data.message);
                    console.log('✅ MFA complètement fonctionnel !');
                    
                } catch (error) {
                    console.log('⚠️  Test auto échoué:', error.response?.data?.message);
                }
            }, 35000);

        } catch (error) {
            console.log('❌ Erreur activation:', error.response?.data?.message);
        }

        // Sauvegarder les infos pour référence
        console.log('\n💾 SAUVEGARDE POUR RÉFÉRENCE...');
        const fs = require('fs');
        const testConfig = {
            generatedAt: new Date().toISOString(),
            account: 'RBAC-App (khadsall@test.com)',
            secret: secret,
            otpauthUrl: otpauthUrl,
            testToken: token.substring(0, 30) + '...',
            instructions: [
                '1. Ouvrir Google Authenticator',
                '2. Ajouter compte > Saisir clé',
                '3. Nom: RBAC-App (khadsall@test.com)',
                '4. Clé: ' + secret,
                '5. Type: Basé sur le temps'
            ]
        };

        fs.writeFileSync('./mfa_test_config.json', JSON.stringify(testConfig, null, 2));
        console.log('✅ Configuration sauvée dans : mfa_test_config.json');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        if (error.response) {
            console.error('📋 Détails:', error.response.data);
        }
    }
}

console.log('🎯 Ce script génère une clé de test pour Google Authenticator');
console.log('⚡ Assurez-vous que le serveur tourne (npm start)\n');

generateTestMFAKey();
