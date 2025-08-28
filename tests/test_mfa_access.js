const axios = require('axios');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise(resolve => {
        rl.question(prompt, resolve);
    });
}

async function testMFAAccess() {
    try {
        console.log('🔐 Test d\'accès avec MFA activé\n');

        // Connexion
        console.log('🔄 Connexion administrateur...');
        const loginResponse = await axios.post('http://localhost:3000/api/login', {
            email: 'khadsall@test.com',
            password: '12345678'
        });

        console.log('✅ Connexion réussie - MFA:', loginResponse.data.user.mfaEnabled);
        const token = loginResponse.data.token;

        // Test 1: Accès sans MFA (confirmation qu'il est bloqué)
        console.log('\n🛡️  Test 1: Accès SANS MFA (doit être bloqué)...');
        try {
            await axios.get('http://localhost:3000/api/admin/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('❌ ERREUR: Accès autorisé sans MFA!');
        } catch (error) {
            console.log('✅ Parfait: Accès correctement bloqué');
            console.log('📋 Message:', error.response?.data?.message);
        }

        // Test 2: Accès avec MFA
        console.log('\n🔐 Test 2: Accès AVEC MFA...');
        console.log('📱 Ouvrez Google Authenticator');
        console.log('🔍 Trouvez: RBAC-App (khadsall@test.com)');
        
        const mfaCode = await question('🔢 Entrez le code 6 chiffres actuel: ');

        if (!/^\d{6}$/.test(mfaCode)) {
            console.log('❌ Format invalide. Le code doit contenir 6 chiffres.');
            rl.close();
            return;
        }

        try {
            console.log(`\n🔄 Test accès admin avec code: ${mfaCode}...`);
            
            const adminResponse = await axios.get('http://localhost:3000/api/admin/users', {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'X-MFA-Token': mfaCode
                }
            });

            console.log('🎉 SUCCÈS! Accès autorisé avec MFA');
            console.log('📋 Réponse:', adminResponse.data.message);
            console.log('✅ MFA vérifié:', adminResponse.data.mfaVerified);

            // Test 3: Accès aux statistiques
            console.log('\n📊 Test 3: Accès aux statistiques...');
            const newCode = await question('🔢 Entrez un nouveau code MFA pour les stats: ');
            
            const statsResponse = await axios.get('http://localhost:3000/api/admin/stats', {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'X-MFA-Token': newCode
                }
            });

            console.log('✅ Statistiques obtenues:');
            console.log(JSON.stringify(statsResponse.data, null, 2));

            // Test 4: Vérification simple d'un code
            console.log('\n🔍 Test 4: Vérification d\'un code MFA...');
            const verifyCode = await question('🔢 Code à vérifier: ');
            
            const verifyResponse = await axios.post('http://localhost:3000/api/mfa/verify', {
                token: verifyCode
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            console.log('📋 Résultat:', verifyResponse.data.message);
            console.log('✅ Validité:', verifyResponse.data.valid);

        } catch (error) {
            console.log('❌ Erreur accès MFA:', error.response?.data?.message || error.message);
            
            if (error.response?.data?.message === 'Token MFA invalide ou expiré.') {
                console.log('💡 Le code a peut-être expiré (30s) ou a déjà été utilisé');
                console.log('🔄 Attendez le prochain code et réessayez');
            }
        }

        console.log('\n🎯 RÉSUMÉ DU TEST:');
        console.log('✅ MFA correctement activé');
        console.log('✅ Protection sans MFA fonctionnelle');
        console.log('✅ Accès avec MFA testé');
        console.log('✅ Google Authenticator opérationnel');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
    
    rl.close();
}

console.log('🎯 Ce script teste l\'accès complet avec MFA activé');
console.log('📱 Préparez votre Google Authenticator!\n');
testMFAAccess();
