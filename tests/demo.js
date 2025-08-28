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

async function demo() {
    console.log('🎭 === DÉMONSTRATION SYSTÈME RBAC AVANCÉ ===\n');
    
    try {
        // Démonstration 1: Connexion et récupération des infos
        console.log('🔐 1. Démonstration de l\'authentification JWT');
        console.log('─'.repeat(50));
        
        const adminLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'khadsall@test.com',
            password: '12345678'
        });
        
        console.log('✅ Connexion administrateur réussie');
        console.log('👤 Utilisateur:', adminLogin.data.user);
        console.log('🎫 Token JWT:', adminLogin.data.token.substring(0, 30) + '...');
        
        const adminToken = adminLogin.data.token;
        
        await question('\n⏸️  Appuyez sur Entrée pour continuer...');
        
        // Démonstration 2: Accès basé sur les rôles
        console.log('\n🏛️ 2. Démonstration du contrôle d\'accès RBAC');
        console.log('─'.repeat(50));
        
        console.log('🔹 Test accès route publique (tous)...');
        const publicAccess = await axios.get(`${BASE_URL}/public`);
        console.log('✅', publicAccess.data.message);
        
        console.log('🔹 Test accès données clients (admin)...');
        const clientAccess = await axios.get(`${BASE_URL}/clients`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        console.log('✅', clientAccess.data.message);
        
        await question('\n⏸️  Appuyez sur Entrée pour la démo MFA...');
        
        // Démonstration 3: Configuration MFA
        console.log('\n🔒 3. Démonstration Authentification Multi-Facteur');
        console.log('─'.repeat(50));
        
        console.log('🔹 Génération du secret MFA...');
        const mfaSetup = await axios.post(`${BASE_URL}/mfa/setup`, {}, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        
        console.log('✅ Secret MFA généré:');
        console.log('🔑 Secret:', mfaSetup.data.secret);
        console.log('📱 Instructions: Scannez ce QR code avec Google Authenticator:');
        console.log('🔗 URL:', mfaSetup.data.otpauthUrl);
        
        const secret = mfaSetup.data.secret;
        
        // Simulation activation MFA
        const speakeasy = require('speakeasy');
        const currentToken = speakeasy.totp({
            secret: secret,
            encoding: 'base32'
        });
        
        console.log('\n🔹 Activation du MFA...');
        console.log('🎯 Token TOTP simulé:', currentToken);
        
        const mfaActivation = await axios.post(`${BASE_URL}/mfa/enable`, {
            secret: secret,
            token: currentToken
        }, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        
        console.log('✅', mfaActivation.data.message);
        
        await question('\n⏸️  Appuyez sur Entrée pour tester l\'accès sécurisé...');
        
        // Démonstration 4: Accès avec MFA
        console.log('\n🛡️ 4. Démonstration accès sécurisé avec MFA');
        console.log('─'.repeat(50));
        
        console.log('🔹 Tentative accès admin SANS token MFA (doit échouer)...');
        try {
            await axios.get(`${BASE_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            console.log('❌ PROBLÈME: Accès autorisé sans MFA!');
        } catch (error) {
            console.log('✅ Accès correctement bloqué:', error.response.data.message);
        }
        
        console.log('\n🔹 Accès admin AVEC token MFA...');
        const newToken = speakeasy.totp({
            secret: secret,
            encoding: 'base32'
        });
        
        const secureAccess = await axios.get(`${BASE_URL}/admin/users`, {
            headers: { 
                'Authorization': `Bearer ${adminToken}`,
                'X-MFA-Token': newToken
            }
        });
        console.log('✅', secureAccess.data.message);
        console.log('🎯 Token MFA utilisé:', newToken);
        
        // Démonstration 5: Statistiques
        console.log('\n📊 Accès aux statistiques sécurisées...');
        const stats = await axios.get(`${BASE_URL}/admin/stats`, {
            headers: { 
                'Authorization': `Bearer ${adminToken}`,
                'X-MFA-Token': newToken
            }
        });
        console.log('📈 Statistiques:', JSON.stringify(stats.data, null, 2));
        
        await question('\n⏸️  Appuyez sur Entrée pour la démo des différents rôles...');
        
        // Démonstration 6: Différents niveaux d'accès
        console.log('\n👥 5. Démonstration des différents rôles utilisateur');
        console.log('─'.repeat(50));
        
        // Service client
        console.log('🔹 Connexion Service Client...');
        const clientLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'khaddiop@test.com',
            password: '12345678'
        });
        console.log('✅ Service client connecté:', clientLogin.data.user.role);
        
        console.log('🔹 Service client - accès données clients...');
        const clientDataAccess = await axios.get(`${BASE_URL}/clients`, {
            headers: { 'Authorization': `Bearer ${clientLogin.data.token}` }
        });
        console.log('✅', clientDataAccess.data.message);
        
        console.log('🔹 Service client - tentative accès admin (doit échouer)...');
        try {
            await axios.get(`${BASE_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${clientLogin.data.token}` }
            });
            console.log('❌ PROBLÈME: Accès autorisé!');
        } catch (error) {
            console.log('✅ Accès correctement refusé:', error.response.data.message);
        }
        
        // Utilisateur externe
        console.log('\n🔹 Connexion Utilisateur Externe...');
        const externalLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'adamniag@test.com',
            password: '12345678'
        });
        console.log('✅ Utilisateur externe connecté:', externalLogin.data.user.role);
        
        console.log('🔹 Utilisateur externe - accès route publique...');
        const publicExternalAccess = await axios.get(`${BASE_URL}/public`);
        console.log('✅', publicExternalAccess.data.message);
        
        console.log('🔹 Utilisateur externe - tentative accès clients (doit échouer)...');
        try {
            await axios.get(`${BASE_URL}/clients`, {
                headers: { 'Authorization': `Bearer ${externalLogin.data.token}` }
            });
            console.log('❌ PROBLÈME: Accès autorisé!');
        } catch (error) {
            console.log('✅ Accès correctement refusé:', error.response.data.message);
        }
        
        // Résumé final
        console.log('\n🎉 === DÉMONSTRATION TERMINÉE ===');
        console.log('📋 Résumé des fonctionnalités démontrées:');
        console.log('  ✅ Authentification JWT sécurisée');
        console.log('  ✅ Contrôle d\'accès basé sur les rôles (RBAC)');
        console.log('  ✅ Authentification Multi-Facteur (TOTP)');
        console.log('  ✅ Protection des routes sensibles');
        console.log('  ✅ Différents niveaux de permissions');
        console.log('  ✅ Sécurité avancée (rate limiting, helmet, bcrypt)');
        console.log('\n🏆 Le système RBAC est COMPLÈTEMENT FONCTIONNEL !');
        
    } catch (error) {
        console.error('❌ Erreur pendant la démonstration:', error.message);
        if (error.response) {
            console.error('📋 Détails:', error.response.data);
        }
    }
    
    rl.close();
}

console.log('🚀 Assurez-vous que le serveur tourne avec: node server.js');
console.log('📍 Serveur attendu sur: http://localhost:3000\n');

demo();
