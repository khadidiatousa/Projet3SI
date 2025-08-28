const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function checkMFAStatus() {
    try {
        console.log('🔍 Vérification du statut MFA...\n');

        // Connexion pour obtenir le token
        console.log('🔐 Connexion administrateur...');
        const loginResponse = await axios.post(`${BASE_URL}/login`, {
            email: 'khadsall@test.com',
            password: '12345678'
        });

        console.log('✅ Connexion réussie');
        console.log('👤 Informations utilisateur:');
        console.log(JSON.stringify(loginResponse.data.user, null, 2));

        const token = loginResponse.data.token;
        const mfaEnabled = loginResponse.data.user.mfaEnabled;

        // Statut MFA
        console.log('\n🔒 STATUT MFA:');
        if (mfaEnabled) {
            console.log('✅ MFA ACTIVÉ pour cet utilisateur');
            
            // Test d'accès sans MFA (doit échouer)
            console.log('\n🧪 Test accès admin sans token MFA...');
            try {
                await axios.get(`${BASE_URL}/admin/users`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                console.log('❌ PROBLÈME: Accès autorisé sans MFA!');
            } catch (error) {
                console.log('✅ Parfait: Accès bloqué sans MFA');
                console.log('📋 Message:', error.response?.data?.message);
            }

            console.log('\n📱 Pour accéder aux routes admin, vous devez:');
            console.log('1. Ouvrir Google Authenticator');
            console.log('2. Trouver le compte: RBAC-App (khadsall@test.com)');
            console.log('3. Utiliser le code 6 chiffres avec le header: X-MFA-Token');
            
        } else {
            console.log('❌ MFA NON ACTIVÉ pour cet utilisateur');
            console.log('\n📋 Pour activer le MFA:');
            console.log('1. npm run test:mfa');
            console.log('2. Suivre les instructions de configuration');
        }

        // Vérification des données dans le fichier
        console.log('\n📊 Vérification dans la base de données...');
        const fs = require('fs');
        const data = JSON.parse(fs.readFileSync('./data/data.json', 'utf8'));
        const user = data.users.find(u => u.email === 'khadsall@test.com');
        
        if (user) {
            console.log('🔍 Données utilisateur en base:');
            console.log(`   - MFA activé: ${user.mfaEnabled || false}`);
            console.log(`   - Secret MFA: ${user.mfaSecret ? 'Configuré' : 'Non configuré'}`);
        }

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        if (error.response) {
            console.error('📋 Détails:', error.response.data);
        }
    }
}

checkMFAStatus();
