const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testRBAC() {
    try {
        console.log('🔧 Test du système RBAC...\n');

        // Test 1: Connexion administrateur
        console.log('1️⃣ Test connexion administrateur...');
        const adminLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'khadsall@test.com',
            password: '12345678'
        });
        console.log('✅ Token administrateur obtenu:', adminLogin.data.token.substring(0, 20) + '...');

        // Test 2: Connexion service client
        console.log('\n2️⃣ Test connexion service client...');
        const clientServiceLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'khaddiop@test.com',
            password: '12345678'
        });
        console.log('✅ Token service client obtenu:', clientServiceLogin.data.token.substring(0, 20) + '...');

        // Test 3: Connexion utilisateur externe
        console.log('\n3️⃣ Test connexion utilisateur externe...');
        const externalUserLogin = await axios.post(`${BASE_URL}/login`, {
            email: 'adamniag@test.com',
            password: '12345678'
        });
        console.log('✅ Token utilisateur externe obtenu:', externalUserLogin.data.token.substring(0, 20) + '...');

        // Test 4: Accès route publique (sans authentification)
        console.log('\n4️⃣ Test route publique...');
        const publicAccess = await axios.get(`${BASE_URL}/public`);
        console.log('✅ Accès public:', publicAccess.data.message);

        // Test 5: Administrateur - Gestion des utilisateurs
        console.log('\n5️⃣ Test accès admin - gestion utilisateurs...');
        try {
            const adminUsersAccess = await axios.get(`${BASE_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${adminLogin.data.token}` }
            });
            console.log('✅ Accès admin autorisé:', adminUsersAccess.data.message);
        } catch (error) {
            console.log('❌ Erreur accès admin:', error.response?.data?.message || error.message);
        }

        // Test 6: Service client - Accès données clients
        console.log('\n6️⃣ Test accès service client - données clients...');
        try {
            const clientServiceAccess = await axios.get(`${BASE_URL}/clients`, {
                headers: { 'Authorization': `Bearer ${clientServiceLogin.data.token}` }
            });
            console.log('✅ Accès service client autorisé:', clientServiceAccess.data.message);
        } catch (error) {
            console.log('❌ Erreur accès service client:', error.response?.data?.message || error.message);
        }

        // Test 7: Utilisateur externe - Tentative accès admin (doit échouer)
        console.log('\n7️⃣ Test utilisateur externe - tentative accès admin (doit échouer)...');
        try {
            const unauthorizedAccess = await axios.get(`${BASE_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${externalUserLogin.data.token}` }
            });
            console.log('❌ PROBLÈME: Accès non autorisé accordé!');
        } catch (error) {
            console.log('✅ Accès correctement refusé:', error.response?.data?.message || error.message);
        }

        // Test 8: Utilisateur externe - Tentative accès clients (doit échouer)
        console.log('\n8️⃣ Test utilisateur externe - tentative accès clients (doit échouer)...');
        try {
            const unauthorizedClientAccess = await axios.get(`${BASE_URL}/clients`, {
                headers: { 'Authorization': `Bearer ${externalUserLogin.data.token}` }
            });
            console.log('❌ PROBLÈME: Accès non autorisé accordé!');
        } catch (error) {
            console.log('✅ Accès correctement refusé:', error.response?.data?.message || error.message);
        }

        console.log('\n🎉 Tests terminés!');

    } catch (error) {
        console.error('❌ Erreur lors des tests:', error.message);
    }
}

testRBAC();
