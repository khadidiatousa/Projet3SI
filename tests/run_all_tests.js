const { spawn } = require('child_process');
const path = require('path');

class TestRunner {
    constructor() {
        this.tests = [
            {
                name: 'Tests RBAC de base',
                command: 'node',
                args: ['tests/test_basic_rbac.js'],
                icon: '🧪',
                timeout: 10000
            },
            {
                name: 'Tests MFA avancés',
                command: 'node',
                args: ['tests/test_advanced_mfa.js'],
                icon: '🔐',
                timeout: 15000
            },
            {
                name: 'Vérification statut MFA',
                command: 'node',
                args: ['tests/check_mfa_status.js'],
                icon: '🔍',
                timeout: 5000
            }
        ];
    }

    async runTest(test) {
        return new Promise((resolve) => {
            console.log(`\n${test.icon} === ${test.name.toUpperCase()} ===`);
            console.log('═'.repeat(50));

            const startTime = Date.now();
            const process = spawn(test.command, test.args, { 
                stdio: 'inherit',
                cwd: path.resolve(__dirname, '..')
            });

            const timeout = setTimeout(() => {
                process.kill('SIGTERM');
                console.log('⏰ Test interrompu (timeout)');
                resolve({ success: false, error: 'timeout' });
            }, test.timeout);

            process.on('close', (code) => {
                clearTimeout(timeout);
                const duration = Date.now() - startTime;
                
                if (code === 0) {
                    console.log(`✅ ${test.name} - RÉUSSI (${duration}ms)`);
                    resolve({ success: true, duration });
                } else {
                    console.log(`❌ ${test.name} - ÉCHOUÉ (code: ${code})`);
                    resolve({ success: false, error: `exit code ${code}` });
                }
            });

            process.on('error', (error) => {
                clearTimeout(timeout);
                console.log(`❌ Erreur lors du lancement: ${error.message}`);
                resolve({ success: false, error: error.message });
            });
        });
    }

    async runAllTests() {
        console.log('🚀 === SUITE DE TESTS RBAC COMPLÈTE ===');
        console.log('📋 Tests programmés:', this.tests.length);
        console.log('⏰ Durée estimée: ~30 secondes\n');

        const results = [];
        let successCount = 0;

        for (let i = 0; i < this.tests.length; i++) {
            const test = this.tests[i];
            console.log(`\n📍 Test ${i + 1}/${this.tests.length}`);
            
            const result = await this.runTest(test);
            results.push({ test: test.name, ...result });
            
            if (result.success) {
                successCount++;
            }

            // Pause entre les tests
            if (i < this.tests.length - 1) {
                console.log('\n⏳ Pause 2 secondes...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }

        // Résumé final
        console.log('\n🏁 === RÉSUMÉ FINAL ===');
        console.log('═'.repeat(50));
        console.log(`📊 Tests exécutés: ${results.length}`);
        console.log(`✅ Réussis: ${successCount}`);
        console.log(`❌ Échoués: ${results.length - successCount}`);
        console.log(`📈 Taux de réussite: ${Math.round((successCount / results.length) * 100)}%`);

        console.log('\n📋 Détail des résultats:');
        results.forEach((result, index) => {
            const status = result.success ? '✅ RÉUSSI' : '❌ ÉCHOUÉ';
            const duration = result.duration ? `(${result.duration}ms)` : `(${result.error})`;
            console.log(`   ${index + 1}. ${result.test}: ${status} ${duration}`);
        });

        if (successCount === results.length) {
            console.log('\n🎉 TOUS LES TESTS ONT RÉUSSI !');
            console.log('✅ Système RBAC complètement fonctionnel');
            console.log('🔐 MFA opérationnel');
            console.log('🛡️ Sécurité validée');
        } else {
            console.log('\n⚠️  Certains tests ont échoué');
            console.log('🔧 Vérifiez les logs ci-dessus pour plus de détails');
        }

        console.log('\n📚 Pour plus de détails: tests/README.md');
        
        return { 
            total: results.length, 
            success: successCount, 
            failed: results.length - successCount 
        };
    }
}

// Fonction d'aide
function showHelp() {
    console.log('🧪 === SUITE DE TESTS RBAC ===\n');
    console.log('Usage:');
    console.log('  node tests/run_all_tests.js        # Exécuter tous les tests');
    console.log('  node tests/run_all_tests.js --help # Afficher cette aide\n');
    console.log('Tests inclus:');
    console.log('  🧪 Tests RBAC de base');
    console.log('  🔐 Tests MFA avancés');
    console.log('  🔍 Vérification statut MFA\n');
    console.log('Prérequis:');
    console.log('  ✅ Serveur démarré (npm start)');
    console.log('  ✅ Dépendances installées (npm install)');
}

// Point d'entrée
async function main() {
    if (process.argv.includes('--help') || process.argv.includes('-h')) {
        showHelp();
        return;
    }

    console.log('⚡ Vérification que le serveur est démarré...');
    
    // Vérification rapide que le serveur répond
    try {
        const axios = require('axios');
        await axios.get('http://localhost:3000/api/public', { timeout: 2000 });
        console.log('✅ Serveur détecté sur le port 3000\n');
    } catch (error) {
        console.log('❌ Serveur non détecté sur le port 3000');
        console.log('💡 Démarrez le serveur avec: npm start');
        console.log('⏳ Puis relancez les tests\n');
        process.exit(1);
    }

    const runner = new TestRunner();
    const results = await runner.runAllTests();
    
    // Code de sortie basé sur les résultats
    process.exit(results.failed > 0 ? 1 : 0);
}

main().catch(error => {
    console.error('❌ Erreur fatale:', error.message);
    process.exit(1);
});
