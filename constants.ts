
import type { User, Analysis, Disease, SystemLog } from './types';
import { AnalysisStatus } from './types';

export const MOCK_USERS: User[] = [
    { id: 'user-01', username: 'user01', role: 'user', active: true, created_at: '2023-10-26T10:00:00Z' },
    { id: 'admin-01', username: 'admin', role: 'admin', active: true, created_at: '2023-10-25T09:00:00Z' },
    { id: 'user-02', username: 'user02', role: 'user', active: true, created_at: '2023-11-12T11:00:00Z' },
    { id: 'user-03', username: 'user03', role: 'user', active: false, created_at: '2023-11-15T14:30:00Z' },
];

export const MOCK_DISEASES: Disease[] = [
    { id: 'disease-01', nome: 'Pinta Preta', descricao: 'Causada pelo fungo Alternaria solani.' },
    { id: 'disease-02', nome: 'Requeima', descricao: 'Causada pelo oomiceto Phytophthora infestans.' },
    { id: 'disease-03', nome: 'Saudável', descricao: 'A folha não apresenta sinais de doenças.' },
    { id: 'disease-04', nome: 'Murcha Bacteriana', descricao: 'Causada pela bactéria Ralstonia solanacearum.' },
    { id: 'disease-05', nome: 'Infecção Viral', descricao: 'Causada por vários tipos de vírus da batata.' },
];

const getRandomDate = (start: Date, end: Date) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Potato farming regions in Brazil (Minas Gerais, São Paulo, Paraná, Rio Grande do Sul) for realistic clustering
const FARMING_HOTSPOTS = [
    { lat: -19.9167, lng: -43.9345 }, // Belo Horizonte, MG
    { lat: -23.5505, lng: -46.6333 }, // São Paulo, SP
    { lat: -25.4284, lng: -49.2733 }, // Curitiba, PR
    { lat: -30.0346, lng: -51.2177 }  // Porto Alegre, RS
];

// Users eligible for mock historical data (excluding user01 who should start fresh)
const MOCK_HISTORY_USERS = MOCK_USERS.filter(u => u.username !== 'user01');

export const MOCK_ANALYSES: Analysis[] = Array.from({ length: 150 }, (_, i) => {
    const user = MOCK_HISTORY_USERS[Math.floor(Math.random() * MOCK_HISTORY_USERS.length)];
    const disease = MOCK_DISEASES[Math.floor(Math.random() * MOCK_DISEASES.length)];
    const confidence = Math.random() * (0.99 - 0.75) + 0.75;
    const date = getRandomDate(new Date(2023, 8, 1), new Date());
    
    // Select a random hotspot and generate coordinates around it for realistic clustering
    const hotspot = FARMING_HOTSPOTS[Math.floor(Math.random() * FARMING_HOTSPOTS.length)];
    const latitude = hotspot.lat + (Math.random() - 0.5) * 2.5; // Spread within a ~2.5 degree range
    const longitude = hotspot.lng + (Math.random() - 0.5) * 2.5;

    return {
        id: `analysis-${i + 1}`,
        user_id: user.id,
        username: user.username,
        request_id: `req-${Date.now()}-${i}`,
        latitude,
        longitude,
        location_precision: Math.random() * 50,
        image_original_url: `https://picsum.photos/seed/${i+1}/400/300`,
        image_processed_url: `https://picsum.photos/seed/${i+1}-processed/400/300`,
        detections: disease.nome !== 'Saudável' ? [
            { box: [100, 120, 250, 280], label: disease.nome, confidence }
        ] : [],
        diagnostico_label: disease.nome,
        diagnostico_confidence: confidence,
        processing_time_ms: Math.floor(Math.random() * (5000 - 1500) + 1500),
        status: AnalysisStatus.SUCCESS,
        created_at: date.toISOString(),
    };
});


export const MOCK_LOGS: SystemLog[] = [
    { id: 'log-1', user_id: 'admin-01', username: 'admin', acao: 'LOGIN_SUCCESS', detalhes: { from: 'dashboard' }, ip: '192.168.1.1', created_at: new Date().toISOString() },
    { id: 'log-2', user_id: 'user-01', username: 'user01', acao: 'LOGIN_SUCCESS', detalhes: { from: 'web' }, ip: '201.45.33.12', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: 'log-3', user_id: 'admin-01', username: 'admin', acao: 'DELETE_ANALYSIS', detalhes: { analysis_id: 'analysis-12' }, ip: '192.168.1.1', created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: 'log-4', user_id: null, acao: 'ROBOFLOW_ERROR', detalhes: { error: 'API timeout' }, ip: '10.0.0.5', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 'log-5', user_id: 'admin-01', username: 'admin', acao: 'USER_CREATED', detalhes: { new_user: 'user04' }, ip: '192.168.1.1', created_at: new Date(Date.now() - 172800000).toISOString() },
];
