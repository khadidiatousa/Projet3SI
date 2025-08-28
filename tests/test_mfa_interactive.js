const axios = require('axios');
const readline = require('readline');

const BASE_URL = 'http://localhost:3000/api';
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise(resolve => {
        rl.question(prompt, resolve);
    });
}

async function testMFAInteractive() {
    console.log('🔐 === TEST INTERACTIF MFA ===\n');
    console.log('Ce script vous guide pour tester le MFA avec Google Authenticator\n');
    
    try {
        // Étape 1: Connexion
        console.log('📋 Étape 1: Connexion...');
        const email = await question('📧 Email (ou Entrée pour admin): ') || 'khadsall@test.com';
        const password = await question('🔑 Mot de passe (ou Entrée pour 12345678): ') || '12345678';
        
        console.log(`\n🔄 Connexion avec ${email}...`);
        const loginResponse = await axios.post(`${BASE_URL}/login`, {
            email: email,
            password: password
        });
        
        console.log('✅ Connexion réussie !');
        console.log('👤 Utilisateur:', JSON.stringify(loginResponse.data.user, null, 2));
        
        const token = loginResponse.data.token;
        
        await question('\n⏸️  Appuyez sur Entrée pour continuer...');
        
        // Étape 2: Génération du secret MFA
        console.log('\n📋 Étape 2: Génération du secret MFA...');
        
        const mfaSetup = await axios.post(`${BASE_URL}/mfa/setup`, {}, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('✅ Secret MFA généré !');
        console.log('🔑 Secret TOTP:', mfaSetup.data.secret);
        console.log('🔗 URL TOTP:', mfaSetup.data.otpauthUrl);
        
        console.log('\n📱 INSTRUCTIONS GOOGLE AUTHENTICATOR:');
        console.log('1. Téléchargez Google Authenticator sur votre smartphone');
        console.log('2. Ouvrez l\'app et scannez le QR code ou');
        console.log('3. Ajoutez manuellement avec ces informations:');
        console.log(`   - Nom: RBAC-App (${email})`);
        console.log(`   - Clé: ${mfaSetup.data.secret}`);
        console.log('   - Type: Basé sur le temps');
        
        // Affichage du QR code (en texte)
        console.log('\n📊 QR Code généré (copiez l\'URL dans un navigateur pour l\'afficher):');
        console.log(mfaSetup.data.qrCode.substring(0, 100) + '...');
        
        await question('\n⏸️  Configurez Google Authenticator puis appuyez sur Entrée...');
        
        // Étape 3: Activation MFA
        console.log('\n📋 Étape 3: Activation MFA...');
        
        const firstToken = await question('🔢 Entrez le code à 6 chiffres de Google Authenticator: ');
        
        if (!/^\d{6}$/.test(firstToken)) {
            throw new Error('Le code doit contenir exactement 6 chiffres');
        }
        
        console.log(`\n🔄 Activation MFA avec le token: ${firstToken}...`);
        
        const enableResponse = await axios.post(`${BASE_URL}/mfa/enable`, {
            secret: mfaSetup.data.secret,
            token: firstToken
        }, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('✅', enableResponse.data.message);
        
        await question('\n⏸️  MFA activé ! Appuyez sur Entrée pour tester...');
        
        // Étape 4: Test accès sans MFA (doit échouer)
        console.log('\n📋 Étape 4: Test accès SANS token MFA (doit échouer)...');
        
        try {
            await axios.get(`${BASE_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('❌ PROBLÈME: L\'accès a été autorisé sans MFA !');
        } catch (error) {
            console.log('✅ Parfait ! Accès correctement bloqué:', error.response.data.message);
        }
        
        await question('\n⏸️  Appuyez sur Entrée pour tester avec MFA...');
        
        // Étape 5: Test accès avec MFA
        console.log('\n📋 Étape 5: Test accès AVEC token MFA...');
        
        const secondToken = await question('🔢 Entrez un NOUVEAU code Google Authenticator: ');
        
        if (!/^\d{6}$/.test(secondToken)) {
            throw new Error('Le code doit contenir exactement 6 chiffres');
        }
        
        console.log(`\n🔄 Test accès admin avec MFA token: ${secondToken}...`);
        
        const adminAccess = await axios.get(`${BASE_URL}/admin/users`, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'X-MFA-Token': secondToken
            }
        });
        
        console.log('✅ SUCCÈS ! Accès autorisé avec MFA:', adminAccess.data.message);
        
        // Étape 6: Test des statistiques
        console.log('\n📋 Étape 6: Test accès aux statistiques...');
        
        const thirdToken = await question('🔢 Entrez un autre code Google Authenticator pour les stats: ');
        
        const statsAccess = await axios.get(`${BASE_URL}/admin/stats`, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'X-MFA-Token': thirdToken
            }
        });
        
        console.log('✅ Statistiques obtenues:');
        console.log(JSON.stringify(statsAccess.data, null, 2));
        
        // Étape 7: Test de vérification
        console.log('\n📋 Étape 7: Test de vérification token MFA...');
        
        const verifyToken = await question('🔢 Entrez un code pour vérification: ');
        
        const verifyResponse = await axios.post(`${BASE_URL}/mfa/verify`, {
            token: verifyToken
        }, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('🔍 Résultat vérification:', verifyResponse.data.message);
        console.log('✅ Token valide:', verifyResponse.data.valid);
        
        // Optionnel: Désactivation
        const shouldDisable = await question('\n❓ Voulez-vous désactiver le MFA ? (o/n): ');
        
        if (shouldDisable.toLowerCase() === 'o') {
            const disableToken = await question('🔢 Code MFA pour désactiver: ');
            
            const disableResponse = await axios.post(`${BASE_URL}/mfa/disable`, {}, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'X-MFA-Token': disableToken
                }
            });
            
            console.log('✅', disableResponse.data.message);
        }
        
        // Résumé final
        console.log('\n🎉 === TEST MFA TERMINÉ AVEC SUCCÈS ===');
        console.log('✅ Configuration MFA réussie');
        console.log('✅ Google Authenticator fonctionnel');
        console.log('✅ Accès sécurisé validé');
        console.log('✅ Tokens TOTP validés');
        
        console.log('\n📱 Votre Google Authenticator est maintenant configuré pour:');
        console.log(`   - Compte: RBAC-App (${email})`);
        console.log('   - Nouveau code toutes les 30 secondes');
        console.log('   - Utilisable pour accéder aux routes admin');
        
    } catch (error) {
        console.error('\n❌ Erreur pendant le test MFA:', error.message);
        if (error.response) {
            console.error('📋 Détails de l\'erreur:', JSON.stringify(error.response.data, null, 2));
        }
        
        if (error.message.includes('ECONNREFUSED')) {
            console.error('\n💡 Solution: Assurez-vous que le serveur tourne avec "npm start"');
        }
    }
    
    rl.close();
}

// Instructions de démarrage
console.log('🚀 === PRÉPARATION ===');
console.log('1. Assurez-vous que le serveur tourne: npm start');
console.log('2. Téléchargez Google Authenticator sur votre smartphone');
console.log('3. Suivez les instructions de ce script\n');

testMFAInteractive();
