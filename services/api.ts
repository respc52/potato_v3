
import type { User, Analysis, SystemLog, OverviewStats, Detection } from '../types';
import { AnalysisStatus } from '../types';
import { MOCK_USERS, MOCK_ANALYSES, MOCK_LOGS } from '../constants';

// Simulação de banco de dados local
const STORAGE_KEYS = {
    ANALYSES: 'nexus_analyses',
    LOGS: 'nexus_logs',
    USERS: 'nexus_users',
    SESSION: 'nexus_session'
};

// Helper para carregar dados locais ou usar Mocks iniciais
const getLocalData = <T>(key: string, defaultData: T): T => {
    const stored = localStorage.getItem(key);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error(`Erro ao ler ${key}`, e);
        }
    }
    return defaultData;
};

const setLocalData = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
};

// Mapa de tradução das classes do Roboflow para o Português
const DISEASE_TRANSLATIONS: Record<string, string> = {
    "Early Blight": "Pinta Preta",
    "Late Blight": "Requeima",
    "Healthy": "Saudável",
    "Bacterial": "Murcha Bacteriana",
    "Viral": "Infecção Viral",
    "Potato___Early_blight": "Pinta Preta",
    "Potato___Late_blight": "Requeima",
    "Potato___healthy": "Saudável"
};

const translateLabel = (label: string): string => {
    // Tenta encontrar a tradução exata
    if (DISEASE_TRANSLATIONS[label]) return DISEASE_TRANSLATIONS[label];
    
    // Busca por palavras-chave caso o modelo tenha nomes compostos
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('early')) return "Pinta Preta";
    if (lowerLabel.includes('late')) return "Requeima";
    if (lowerLabel.includes('healthy')) return "Saudável";
    if (lowerLabel.includes('bacteri')) return "Murcha Bacteriana";
    if (lowerLabel.includes('vir')) return "Infecção Viral";

    return label; // Retorna o original se não encontrar tradução
};

export const api = {
    login: async (usernameInput: string, passwordInput: string): Promise<{ user: User; token: string }> => {
        // Simulação de Network Latency
        await new Promise(resolve => setTimeout(resolve, 500));

        const username = usernameInput.trim();
        
        // Lógica de Autenticação Hardcoded para Demo
        let user: User | undefined;

        // Admin
        if (username === 'admin' && passwordInput === 'admin') {
            user = MOCK_USERS.find(u => u.role === 'admin');
        } 
        // User01
        else if (username === 'user01' && (passwordInput === '123456' || passwordInput === 'user01')) {
            user = MOCK_USERS.find(u => u.username === 'user01');
        }
        // User02
        else if (username === 'user02' && passwordInput === '654321') {
            user = MOCK_USERS.find(u => u.username === 'user02');
        }

        if (!user) {
            throw new Error("Credenciais inválidas. Tente 'admin'/'admin' ou 'user01'/'123456'.");
        }

        const token = `mock-token-${user.id}-${Date.now()}`;
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ user, token }));
        
        // Log de login
        const logs = getLocalData(STORAGE_KEYS.LOGS, MOCK_LOGS);
        logs.unshift({
            id: `log-${Date.now()}`,
            user_id: user.id,
            username: user.username,
            acao: 'LOGIN_SUCCESS',
            detalhes: { method: 'local_auth' },
            ip: '127.0.0.1',
            created_at: new Date().toISOString()
        });
        setLocalData(STORAGE_KEYS.LOGS, logs);

        return { user, token };
    },

    logout: async () => {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
    },

    getUserFromToken: async (token: string): Promise<any> => {
        // Recupera sessão do localStorage
        const sessionStr = localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!sessionStr) return null;

        try {
            const session = JSON.parse(sessionStr);
            if (session.token === token) {
                return session;
            }
        } catch (e) {
            return null;
        }
        return null;
    },

    processImage: async (image: File, coords: GeolocationCoordinates, userId: string): Promise<Analysis> => {
        // 1. Configuração do Roboflow
        const ROBOFLOW_API_KEY = "COozXHY9YejwmttPT4Q9";
        const MODEL_ENDPOINT = "potato-detect-v1-02bgf/2";
        const API_URL = `https://detect.roboflow.com/${MODEL_ENDPOINT}?api_key=${ROBOFLOW_API_KEY}`;

        // URL local para exibição
        const imageUrl = URL.createObjectURL(image);
        const user = MOCK_USERS.find(u => u.id === userId) || { username: 'unknown' };

        try {
            // 2. Envio da Imagem para a API Real
            const formData = new FormData();
            formData.append("file", image);

            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Erro na API do Roboflow: ${response.statusText}`);
            }

            const result = await response.json();
            const predictions = result.predictions || [];

            // 3. Processamento dos Resultados
            let topPrediction;
            let detections: Detection[] = [];
            let diagnosticoLabel = "Saudável";
            let diagnosticoConfidence = 0.0;

            if (predictions.length > 0) {
                // Ordena por confiança
                predictions.sort((a: any, b: any) => b.confidence - a.confidence);
                topPrediction = predictions[0];

                // Mapeia detecções para o formato do app
                detections = predictions.map((p: any) => ({
                    box: [
                        p.x - p.width / 2, 
                        p.y - p.height / 2, 
                        p.x + p.width / 2, 
                        p.y + p.height / 2
                    ],
                    label: translateLabel(p.class),
                    confidence: p.confidence
                }));

                diagnosticoLabel = translateLabel(topPrediction.class);
                diagnosticoConfidence = topPrediction.confidence;
            } else {
                // Se não houver detecções, assume saudável com alta confiança (já que o modelo falhou em achar doença)
                diagnosticoLabel = "Saudável";
                diagnosticoConfidence = 0.95; 
            }

            // 4. Criação do Objeto de Análise
            const newAnalysis: Analysis = {
                id: `local-${Date.now()}`,
                user_id: userId,
                username: user.username,
                request_id: result.id || `req-${Date.now()}`,
                latitude: coords.latitude,
                longitude: coords.longitude,
                location_precision: coords.accuracy,
                image_original_url: imageUrl,
                image_processed_url: imageUrl, // Roboflow retorna JSON, usamos a original + bounding boxes no front se necessário
                detections: detections,
                diagnostico_label: diagnosticoLabel,
                diagnostico_confidence: diagnosticoConfidence,
                processing_time_ms: Math.round(result.time * 1000) || 500,
                status: AnalysisStatus.SUCCESS,
                created_at: new Date().toISOString(),
            };

            // 5. Persistência Local
            const currentAnalyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, MOCK_ANALYSES);
            const updatedAnalyses = [newAnalysis, ...currentAnalyses];
            setLocalData(STORAGE_KEYS.ANALYSES, updatedAnalyses);

            return newAnalysis;

        } catch (error) {
            console.error("Erro no processamento Roboflow:", error);
            throw new Error("Falha ao comunicar com o serviço de IA. Verifique sua conexão.");
        }
    },

    getHistory: async (userId: string): Promise<Analysis[]> => {
        const allAnalyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, MOCK_ANALYSES);
        return allAnalyses.filter(a => a.user_id === userId);
    },

    getAllAnalyses: async (): Promise<Analysis[]> => {
        return getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, MOCK_ANALYSES);
    },
    
    deleteAnalysis: async (analysisId: string): Promise<void> => {
        const allAnalyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, MOCK_ANALYSES);
        const updated = allAnalyses.filter(a => a.id !== analysisId);
        setLocalData(STORAGE_KEYS.ANALYSES, updated);
    },

    getDashboardOverview: async (): Promise<OverviewStats> => {
        const analyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, MOCK_ANALYSES);
        
        if (analyses.length === 0) return {
            totalAnalyses: 0, healthyPercentage: 0, topDisease: 'N/A', avgProcessingTime: 0, activeUsers24h: 0
        };

        const total = analyses.length;
        const healthy = analyses.filter(a => a.diagnostico_label === 'Saudável').length;
        const avgTime = Math.round(analyses.reduce((acc, curr) => acc + curr.processing_time_ms, 0) / total);
        
        const counts: Record<string, number> = {};
        analyses.forEach(a => { if(a.diagnostico_label !== 'Saudável') counts[a.diagnostico_label] = (counts[a.diagnostico_label] || 0) + 1; });
        
        const topDisease = Object.keys(counts).length > 0 
            ? Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b) 
            : 'Nenhuma';

        return {
            totalAnalyses: total,
            healthyPercentage: Math.round((healthy / total) * 100),
            topDisease,
            avgProcessingTime: avgTime,
            activeUsers24h: 2 // Mock fixo para demo
        };
    },
    
    getAllUsers: async (): Promise<User[]> => {
        return getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
    },

    updateUser: async (userId: string, updates: Partial<User>): Promise<User> => {
        const users = getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            setLocalData(STORAGE_KEYS.USERS, users);
            return users[index];
        }
        throw new Error("Usuário não encontrado");
    },

    createUser: async (username: string, role: 'user' | 'admin'): Promise<User> => {
        const users = getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
        const newUser: User = {
            id: `user-${Date.now()}`,
            username,
            role,
            active: true,
            created_at: new Date().toISOString()
        };
        const updatedUsers = [newUser, ...users];
        setLocalData(STORAGE_KEYS.USERS, updatedUsers);
        return newUser;
    },
    
    getAuditLogs: async (): Promise<SystemLog[]> => {
        return getLocalData<SystemLog[]>(STORAGE_KEYS.LOGS, MOCK_LOGS);
    },
};
