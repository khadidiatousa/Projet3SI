const fs = require('fs');
const path = require('path');

function cleanupProject() {
    console.log('🧹 === NETTOYAGE DU PROJET RBAC ===\n');
    
    // Fichiers à supprimer
    const filesToRemove = [
        // Documentation excessive
        'BILAN_IMPLEMENTATION.md',
        'GUIDE_TEST_MFA.md',
        'TEST_MFA_CURL.md',
        'IMPROVEMENT_PLAN.md',
        'FILE_ANALYSIS.md',
        
        // Scripts de test redondants
        'demo.js',
        'test_mfa_interactive.js',
        'test_mfa_access.js',
        'check_mfa_status.js',
        'generate_test_mfa_key.js',
        'totp_generator.js',
        
        // Fichiers temporaires
        'mfa_test_config.json',
        
        // Ce script lui-même
        'cleanup_project.js'
    ];

    // Fichiers essentiels à garder
    const essentialFiles = [
        'server.js',
        'package.json',
        'package-lock.json',
        '.env',
        '.env.example',
        'README.md',
        'API_DOCUMENTATION.md',
        'test_rbac.js',
        'test_advanced_rbac.js',
        'scripts/hash_passwords.js',
        'data/data.json',
        'middleware/authenticateToken.js',
        'middleware/checkPermission.js',
        'middleware/requireMFA.js',
        'routes/admin.js',
        'routes/clients.js',
        'services/mfaManager.js'
    ];

    console.log('📋 FICHIERS À SUPPRIMER :');
    console.log('═'.repeat(40));
    
    let removedCount = 0;
    let errors = [];

    filesToRemove.forEach(file => {
        const filePath = path.join('.', file);
        
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log(`✅ Supprimé : ${file}`);
                removedCount++;
            } catch (error) {
                console.log(`❌ Erreur : ${file} - ${error.message}`);
                errors.push(file);
            }
        } else {
            console.log(`⚪ Absent  : ${file}`);
        }
    });

    console.log('\n📊 RÉSUMÉ :');
    console.log('═'.repeat(40));
    console.log(`🗑️  Fichiers supprimés : ${removedCount}`);
    console.log(`❌ Erreurs : ${errors.length}`);
    
    if (errors.length > 0) {
        console.log('\n⚠️  Erreurs rencontrées :');
        errors.forEach(file => console.log(`   - ${file}`));
    }

    console.log('\n✅ FICHIERS ESSENTIELS CONSERVÉS :');
    console.log('═'.repeat(40));
    
    let keptCount = 0;
    essentialFiles.forEach(file => {
        const filePath = path.join('.', file);
        if (fs.existsSync(filePath)) {
            console.log(`✅ ${file}`);
            keptCount++;
        } else {
            console.log(`⚠️  MANQUANT : ${file}`);
        }
    });

    console.log(`\n📊 Fichiers essentiels conservés : ${keptCount}/${essentialFiles.length}`);

    // Nettoyer package.json des scripts inutiles
    console.log('\n🔧 NETTOYAGE PACKAGE.JSON :');
    try {
        const packagePath = './package.json';
        if (fs.existsSync(packagePath)) {
            const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
            
            // Scripts essentiels seulement
            const essentialScripts = {
                "test": "node test_rbac.js",
                "test:advanced": "node test_advanced_rbac.js",
                "start": "node server.js",
                "dev": "node server.js"
            };

            const originalScripts = { ...packageJson.scripts };
            packageJson.scripts = essentialScripts;

            fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));
            
            console.log('✅ Scripts nettoyés dans package.json');
            console.log('📋 Scripts conservés :');
            Object.keys(essentialScripts).forEach(script => {
                console.log(`   - ${script}`);
            });
        }
    } catch (error) {
        console.log('❌ Erreur nettoyage package.json :', error.message);
    }

    console.log('\n🎉 NETTOYAGE TERMINÉ !');
    console.log('═'.repeat(40));
    console.log('✅ Projet optimisé pour le fonctionnement RBAC');
    console.log('📦 Structure minimale et propre');
    console.log('🚀 Prêt pour la production ou démonstration');
    
    console.log('\n🎯 COMMANDES DISPONIBLES :');
    console.log('  npm start           # Démarrer le serveur');
    console.log('  npm test            # Tests RBAC de base');
    console.log('  npm run test:advanced # Tests avec MFA');
}

console.log('⚠️  ATTENTION : Ce script va supprimer les fichiers non essentiels');
console.log('📋 Vérifiez FILE_ANALYSIS.md pour les détails');
console.log('💾 Sauvegardez votre travail si nécessaire\n');

// Demander confirmation (simulée pour automatisation)
console.log('🔄 Démarrage du nettoyage dans 3 secondes...');

setTimeout(() => {
    cleanupProject();
}, 3000);
