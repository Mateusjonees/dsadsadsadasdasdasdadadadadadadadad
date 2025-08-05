import { testDatabaseOperations, checkDatabaseStructure } from './supabaseClient.js';

async function runTests() {
    try {
        console.log('Iniciando testes do Supabase...');

        // Primeiro verificar a estrutura do banco
        const structureOk = await checkDatabaseStructure();
        if (!structureOk) {
            console.log('❌ Falha na verificação da estrutura do banco');
            return;
        }

        console.log('\nIniciando testes de operações...');
        const success = await testDatabaseOperations();
        
        if (success) {
            console.log('\n✅ Todos os testes concluídos com sucesso!');
        } else {
            console.log('\n❌ Falha nos testes de operações');
        }
    } catch (error) {
        console.error('\n❌ Erro durante os testes:', error);
    }
}

runTests();

testDatabaseOperations()
    .then(success => {
        if (success) {
            console.log('Testes concluídos com sucesso!');
        } else {
            console.log('Falha nos testes');
        }
    })
    .catch(error => {
        console.error('Erro durante os testes:', error);
    });
