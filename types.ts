
export type UserRole = 'user' | 'admin';

export interface User {
    id: string;
    username: string;
    role: UserRole;
    active: boolean;
    created_at: string;
}

export enum AnalysisStatus {
    PENDING = 'pending',
    SUCCESS = 'success',
    FAIL = 'fail',
}

export interface Detection {
    box: [number, number, number, number]; // [x_min, y_min, x_max, y_max]
    label: string;
    confidence: number;
}

export interface Analysis {
    id: string;
    user_id: string;
    username?: string; // Added for admin view
    request_id: string;
    latitude: number;
    longitude: number;
    location_precision: number;
    image_original_url: string;
    image_processed_url: string; 
    detections: Detection[];
    diagnostico_label: string;
    diagnostico_confidence: number;
    processing_time_ms: number;
    status: AnalysisStatus;
    created_at: string;
}

export interface Disease {
    id: string;
    nome: string;
    descricao: string;
}

export interface SystemLog {
    id: string;
    user_id: string | null;
    username?: string;
    acao: string;
    detalhes: Record<string, any>;
    ip: string;
    created_at: string;
}

export interface OverviewStats {
    totalAnalyses: number;
    healthyPercentage: number;
    topDisease: string;
    avgProcessingTime: number;
    activeUsers24h: number;
}
