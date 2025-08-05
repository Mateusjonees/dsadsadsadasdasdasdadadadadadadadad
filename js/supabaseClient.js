import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xenqlihghuxhnzodcwkx.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlbnFsaWhnaHV4aG56b2Rjd2t4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzODczMDQsImV4cCI6MjA2ODk2MzMwNH0.UGRBJvg_mcMc1-36U4ahMqU2oIVUQJwFKf0DNN55sC8'

// URL PostgreSQL para conexão direta (se necessário)
export const postgresUrl = 'postgresql://postgres:[YOUR-PASSWORD]@db.xenqlihghuxhnzodcwkx.supabase.co:5432/postgres'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Função para verificar a estrutura do banco de dados
export async function checkDatabaseStructure() {
    try {
        console.log('Verificando estrutura do banco de dados...');

        // Verificar tabela users
        const { data: usersData, error: usersError } = await supabase
            .from('users')
            .select('count(*)', { count: 'exact', head: true });

        if (usersError) {
            console.error('Erro ao verificar tabela users:', usersError.message);
        } else {
            console.log('✅ Tabela users existe');
        }

        // Verificar tabela clients
        const { data: clientsData, error: clientsError } = await supabase
            .from('clients')
            .select('count(*)', { count: 'exact', head: true });

        if (clientsError) {
            console.error('Erro ao verificar tabela clients:', clientsError.message);
        } else {
            console.log('✅ Tabela clients existe');
        }

        // Verificar outras tabelas...
        console.log('✅ Verificação da estrutura do banco de dados concluída');
        return true;
    } catch (error) {
        console.error('❌ Erro ao verificar estrutura do banco:', error.message);
        return false;
    }
}

// Função para testar a conexão e operações do banco de dados
export async function testDatabaseOperations() {
    try {
        console.log('Iniciando testes do banco de dados...');

        // 1. Teste de conexão
        console.log('1. Testando conexão...');
        const { data: testData, error: testError } = await supabase.from('users').select('count').single();
        if (testError) throw new Error(`Erro na conexão: ${testError.message}`);
        console.log('✅ Conexão estabelecida com sucesso');

        // 2. Teste de criação de usuário
        console.log('\n2. Testando criação de usuário...');
        const testUser = {
            username: 'teste_user',
            email: 'teste@exemplo.com',
            password: 'teste123',
            name: 'Usuário Teste',
            role: 'tester'
        };

        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: testUser.email,
            password: testUser.password
        });
        if (authError) throw new Error(`Erro ao criar auth: ${authError.message}`);

        const { data: userData, error: userError } = await supabase
            .from('users')
            .insert([{
                ...testUser,
                auth_id: authData.user.id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }])
            .select();
        if (userError) throw new Error(`Erro ao criar usuário: ${userError.message}`);
        console.log('✅ Usuário criado com sucesso');

        // 3. Teste de leitura
        console.log('\n3. Testando leitura de usuário...');
        const { data: readUser, error: readError } = await supabase
            .from('users')
            .select('*')
            .eq('username', 'teste_user')
            .single();
        if (readError) throw new Error(`Erro ao ler usuário: ${readError.message}`);
        console.log('✅ Usuário lido com sucesso:', readUser.username);

        // 4. Teste de atualização
        console.log('\n4. Testando atualização de usuário...');
        const { error: updateError } = await supabase
            .from('users')
            .update({ name: 'Usuário Teste Atualizado' })
            .eq('username', 'teste_user');
        if (updateError) throw new Error(`Erro ao atualizar usuário: ${updateError.message}`);
        console.log('✅ Usuário atualizado com sucesso');

        // 5. Teste de deleção
        console.log('\n5. Testando deleção de usuário...');
        const { error: deleteError } = await supabase
            .from('users')
            .delete()
            .eq('username', 'teste_user');
        if (deleteError) throw new Error(`Erro ao deletar usuário: ${deleteError.message}`);
        console.log('✅ Usuário deletado com sucesso');

        console.log('\n✅ Todos os testes completados com sucesso!');
        return true;
    } catch (error) {
        console.error('\n❌ Erro durante os testes:', error.message);
        return false;
    }
}

// Função para inicializar a conexão
export async function initializeSupabase() {
    try {
        const { data, error } = await supabase.from('users').select('count');
        if (error) {
            console.error('Erro ao conectar com Supabase:', error.message);
            return false;
        }
        console.log('Conexão com Supabase estabelecida com sucesso!');
        return true;
    } catch (error) {
        console.error('Erro ao inicializar Supabase:', error);
        return false;
    }
}

// Funções de autenticação
export async function signIn(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })
        if (error) throw error
        return { user: data.user, error: null }
    } catch (error) {
        console.error('Erro ao fazer login:', error.message)
        return { user: null, error: error.message }
    }
}

export async function signOut() {
    try {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
    } catch (error) {
        console.error('Erro ao fazer logout:', error.message)
    }
}

// Funções de banco de dados

// Funções de usuário
export async function createUser(userData) {
    try {
        const { data, error } = await supabase
            .from('users')
            .insert([userData])
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao criar usuário:', error.message)
        return null
    }
}

export async function fetchClients() {
    try {
        const { data, error } = await supabase
            .from('clients')
            .select('*')
        if (error) throw error
        return data
    } catch (error) {
        console.error('Erro ao buscar clientes:', error.message)
        return []
    }
}

export async function addClient(client) {
    try {
        const { data, error } = await supabase
            .from('clients')
            .insert([client])
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao adicionar cliente:', error.message)
        return null
    }
}

export async function updateClient(id, updates) {
    try {
        const { data, error } = await supabase
            .from('clients')
            .update(updates)
            .eq('id', id)
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao atualizar cliente:', error.message)
        return null
    }
}

export async function deleteClient(id) {
    try {
        const { error } = await supabase
            .from('clients')
            .delete()
            .eq('id', id)
        if (error) throw error
        return true
    } catch (error) {
        console.error('Erro ao deletar cliente:', error.message)
        return false
    }
}

// Funções para funcionários
export async function fetchEmployees() {
    try {
        const { data, error } = await supabase
            .from('employees')
            .select('*')
        if (error) throw error
        return data
    } catch (error) {
        console.error('Erro ao buscar funcionários:', error.message)
        return []
    }
}

export async function addEmployee(employee) {
    try {
        const { data, error } = await supabase
            .from('employees')
            .insert([employee])
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao adicionar funcionário:', error.message)
        return null
    }
}

// Funções para agendamentos
export async function fetchSchedules() {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .select('*')
        if (error) throw error
        return data
    } catch (error) {
        console.error('Erro ao buscar agendamentos:', error.message)
        return []
    }
}

export async function addSchedule(schedule) {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .insert([schedule])
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao adicionar agendamento:', error.message)
        return null
    }
}

// Funções para estoque
export async function fetchStock() {
    try {
        const { data, error } = await supabase
            .from('stock')
            .select('*')
        if (error) throw error
        return data
    } catch (error) {
        console.error('Erro ao buscar estoque:', error.message)
        return []
    }
}

export async function updateStock(id, updates) {
    try {
        const { data, error } = await supabase
            .from('stock')
            .update(updates)
            .eq('id', id)
            .select()
        if (error) throw error
        return data[0]
    } catch (error) {
        console.error('Erro ao atualizar estoque:', error.message)
        return null
    }
}
