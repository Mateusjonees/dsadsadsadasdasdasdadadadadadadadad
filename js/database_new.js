// Database module for neuropsychology system
import { supabase, initializeSupabase } from './supabaseClient.js';

// Função para inicializar os usuários
async function initializeUsers() {
    const users = [
        {
            username: 'raquel',
            password: 'admin123',
            name: 'Coordenadora Raquel (Floresta)',
            role: 'coordinator_floresta',
            email: 'raquel@exemplo.com'
        },
        {
            username: 'tatiana_admin',
            password: 'admin123',
            name: 'Tatiane',
            role: 'coordinator_madre',
            email: 'tatiane.admin@exemplo.com'
        },
        {
            username: 'tatiana_neuro',
            password: 'admin123',
            name: 'Coordenadora Tatiana (Floresta)',
            role: 'coordinator_floresta',
            email: 'tatiana.neuro@exemplo.com'
        },
        {
            username: 'musica',
            password: 'teste123',
            name: 'Maria Melodia',
            role: 'musictherapist',
            address: 'Rua da Harmonia, 123',
            academicInfo: {
                institution: 'Conservatório Musical',
                graduationPeriod: 'Pós-graduação',
                education: 'Musicoterapia',
                discipline: 'Musicoterapia Clínica'
            },
            phone: '(31) 98877-6655',
            email: 'maria.melodia@example.com',
            cpf: '111.222.333-44'
        }
    ];

    try {
        // Verificar se já existem usuários
        const { count } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });

        if (count === 0) {
            // Criar usuários no Supabase Auth
            for (const user of users) {
                const { data: authUser, error: authError } = await supabase.auth.signUp({
                    email: user.email,
                    password: user.password
                });

                if (authError) throw authError;

                // Criar perfil do usuário na tabela users
                const { error: profileError } = await supabase
                    .from('users')
                    .insert([{
                        ...user,
                        auth_id: authUser.user.id,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }]);

                if (profileError) throw profileError;
            }

            console.log('Usuários iniciais criados com sucesso');
        }

        return true;
    } catch (error) {
        console.error('Erro ao inicializar usuários:', error);
        return false;
    }
}

// Database operations
export const db = {
    // Dados em memória
    users: [],
    clients: [],
    schedules: [],
    dailyNotes: [],
    generalDocuments: [],
    notifications: [],
    roles: [],
    stockItems: [],
    stockMovements: [],
    anamnesisTypes: [
        ...Array.from({length: 40}, (_, i) => ({ id: `anamnese-${i+1}`, name: `Sessão ${i+1}` }))
    ],

    // Funções de acesso ao banco
    async getClients() {
        const { data, error } = await supabase.from('clients').select('*');
        return error ? [] : data;
    },

    async getSchedules() {
        const { data, error } = await supabase.from('schedules').select('*');
        return error ? [] : data;
    },

    async getDailyNotes() {
        const { data, error } = await supabase.from('daily_notes').select('*');
        return error ? [] : data;
    },

    async getGeneralDocuments() {
        const { data, error } = await supabase.from('general_documents').select('*');
        return error ? [] : data;
    },

    async getNotifications() {
        const { data, error } = await supabase.from('notifications').select('*');
        return error ? [] : data;
    },

    async getRoles() {
        const { data, error } = await supabase.from('roles').select('*');
        return error ? [] : data;
    },

    async getUsers() {
        const { data, error } = await supabase.from('users').select('*');
        return error ? [] : data;
    },

    async getUserByUsername(username) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .single();
        return error ? null : data;
    }
};

// Função para salvar dados no Supabase
export async function saveDb() {
    try {
        // Salvar usuários
        const { error: usersError } = await supabase
            .from('users')
            .upsert(db.users.map(user => ({
                ...user,
                updated_at: new Date().toISOString()
            })));
        if (usersError) throw usersError;

        // Salvar clientes
        const { error: clientsError } = await supabase
            .from('clients')
            .upsert(db.clients.map(client => ({
                ...client,
                updated_at: new Date().toISOString()
            })));
        if (clientsError) throw clientsError;

        // Salvar agendamentos
        const { error: schedulesError } = await supabase
            .from('schedules')
            .upsert(db.schedules.map(schedule => ({
                ...schedule,
                updated_at: new Date().toISOString()
            })));
        if (schedulesError) throw schedulesError;

        // Salvar notas diárias
        const { error: notesError } = await supabase
            .from('daily_notes')
            .upsert(db.dailyNotes.map(note => ({
                ...note,
                updated_at: new Date().toISOString()
            })));
        if (notesError) throw notesError;

        console.log('Dados salvos com sucesso no Supabase');
    } catch (error) {
        console.error('Erro ao salvar dados no Supabase:', error);
        throw error;
    }
}

// Função para carregar dados do Supabase
export async function loadDb() {
    try {
        // Carregar usuários
        const { data: users, error: usersError } = await supabase
            .from('users')
            .select('*')
            .order('id');
        if (usersError) throw usersError;
        db.users = users || [];

        // Carregar clientes
        const { data: clients, error: clientsError } = await supabase
            .from('clients')
            .select('*')
            .order('id');
        if (clientsError) throw clientsError;
        db.clients = clients || [];

        // Carregar agendamentos
        const { data: schedules, error: schedulesError } = await supabase
            .from('schedules')
            .select('*')
            .order('date');
        if (schedulesError) throw schedulesError;
        db.schedules = schedules || [];

        // Carregar notas diárias
        const { data: notes, error: notesError } = await supabase
            .from('daily_notes')
            .select('*')
            .order('date', { ascending: false });
        if (notesError) throw notesError;
        db.dailyNotes = notes || [];

        // Carregar documentos gerais
        const { data: docs, error: docsError } = await supabase
            .from('general_documents')
            .select('*')
            .order('created_at', { ascending: false });
        if (docsError) throw docsError;
        db.generalDocuments = docs || [];

        // Carregar estoque
        const { data: stock, error: stockError } = await supabase
            .from('stock_items')
            .select('*')
            .order('name');
        if (stockError) throw stockError;
        db.stockItems = stock || [];

        // Carregar movimentações de estoque
        const { data: movements, error: movementsError } = await supabase
            .from('stock_movements')
            .select('*')
            .order('date', { ascending: false });
        if (movementsError) throw movementsError;
        db.stockMovements = movements || [];

        console.log('Dados carregados com sucesso do Supabase');
        return true;
    } catch (error) {
        console.error('Erro ao carregar dados do Supabase:', error);
        return false;
    }
}

// Função de inicialização do banco de dados
async function initDatabase() {
    try {
        // Inicializar conexão
        const connected = await initializeSupabase();
        if (!connected) {
            throw new Error('Falha ao conectar com o Supabase');
        }

        // Inicializar usuários
        await initializeUsers();

        // Carregar dados do Supabase para a memória
        await loadDb();

        console.log('Banco de dados inicializado com sucesso');
        return true;
    } catch (error) {
        console.error('Erro durante inicialização:', error);
        return false;
    }
}

// Iniciar o banco de dados
initDatabase();
