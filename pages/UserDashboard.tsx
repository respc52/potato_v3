
import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import type { Analysis } from '../types';
import { Button, Card, CardContent, Spinner, Modal, ConfidenceBar, TabButton } from '../components/common';
import { UploadIcon, HistoryIcon, LogoutIcon, CameraIcon, MenuIcon, MapIcon } from '../components/icons';

// Fix for default marker icon in Leaflet
try {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    });
} catch (e) {
    console.warn("Leaflet icon fix failed", e);
}

// Custom Icons for default and selected states
const potatoIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/000000/potato.png',
    iconSize: [35, 35],
    iconAnchor: [17, 35],
    popupAnchor: [0, -35],
});

const selectedPotatoIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/000000/potato.png',
    iconSize: [50, 50], // Larger for selected state
    iconAnchor: [25, 50],
    popupAnchor: [0, -50],
    className: 'marker-potato-selected' // CSS class for drop-shadow defined in index.html
});

// Função auxiliar para definir cores por doença
const getLabelColor = (label: string): string => {
    const lower = label.toLowerCase();
    
    // Saudável - Verde
    if (lower.includes('saudável') || lower.includes('healthy') || lower.includes('batata saudavel')) {
        return 'text-emerald-600';
    }

    // Doenças - Cores Distintas
    if (lower.includes('requeima') || lower.includes('late blight')) return 'text-rose-600'; // Vermelho Rosado
    if (lower.includes('pinta preta') || lower.includes('early blight')) return 'text-purple-700'; // Roxo
    if (lower.includes('murcha') || lower.includes('bacterial')) return 'text-orange-600'; // Laranja
    if (lower.includes('viral') || lower.includes('vírus') || lower.includes('virus')) return 'text-red-700'; // Vermelho Forte
    if (lower.includes('mosca branca')) return 'text-indigo-600'; // Índigo
    if (lower.includes('mosca minadora')) return 'text-blue-600'; // Azul
    if (lower.includes('vaquinha')) return 'text-yellow-700'; // Amarelo Escuro/Ouro
    if (lower.includes('pulgões') || lower.includes('pulgoes')) return 'text-fuchsia-600'; // Pink
    if (lower.includes('fitofthora') || lower.includes('fito') || lower.includes('fitóftora')) return 'text-cyan-700'; // Ciano Escuro
    if (lower.includes('besouro')) return 'text-lime-700'; // Verde Lima Escuro
    
    return 'text-gray-700'; // Cor padrão para desconhecidos
};


const Header: React.FC<{ onNavClick: (view: 'upload' | 'history') => void; activeView: string; }> = ({ onNavClick, activeView }) => {
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    return (
        <header className="bg-white shadow-md sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center">
                        <img src="https://img.icons8.com/color/48/000000/potato.png" alt="Ícone Batata" className="h-8 w-8"/>
                        <h1 className="text-xl font-bold text-emerald-700 ml-2">NexusImage</h1>
                    </div>
                    <nav className="hidden md:flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
                        <TabButton onClick={() => onNavClick('upload')} isActive={activeView === 'upload'} icon={<UploadIcon />} title="Nova Análise">
                            Nova Análise
                        </TabButton>
                         <TabButton onClick={() => onNavClick('history')} isActive={activeView === 'history'} icon={<HistoryIcon />} title="Histórico">
                           Histórico
                        </TabButton>
                    </nav>
                    <div className="hidden md:flex items-center">
                        <span className="text-gray-600 mr-4">Olá, {user?.username}</span>
                        <button onClick={logout} title="Sair" className="text-gray-500 hover:text-emerald-600">
                           <LogoutIcon />
                        </button>
                    </div>
                    <div className="md:hidden">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-500 hover:text-emerald-600" title="Abrir Menu">
                            <MenuIcon />
                        </button>
                    </div>
                </div>
            </div>
             {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-t">
                    <nav className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <button 
                            onClick={() => { onNavClick('upload'); setIsMenuOpen(false); }} 
                            className={`w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium ${activeView === 'upload' ? 'bg-emerald-100 text-emerald-700' : 'text-gray-600 hover:bg-gray-100'}`}
                            title="Nova Análise"
                        >
                           <UploadIcon /> <span className="ml-3">Nova Análise</span>
                        </button>
                        <button 
                            onClick={() => { onNavClick('history'); setIsMenuOpen(false); }} 
                            className={`w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium ${activeView === 'history' ? 'bg-emerald-100 text-emerald-700' : 'text-gray-600 hover:bg-gray-100'}`}
                            title="Histórico"
                        >
                            <HistoryIcon /> <span className="ml-3">Histórico</span>
                        </button>
                        <div className="border-t my-2"></div>
                         <div className="px-3 py-2 text-sm text-gray-500">Logado como <strong>{user?.username}</strong></div>
                        <button 
                            onClick={logout} 
                            className="w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
                            title="Sair"
                        >
                            <LogoutIcon /> <span className="ml-3">Sair</span>
                        </button>
                    </nav>
                </div>
            )}
        </header>
    );
};

const AnalysisResult: React.FC<{ analysis: Analysis, onReset: () => void }> = ({ analysis, onReset }) => (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800">Resultado da Análise</h2>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
                <Card>
                    <img src={analysis.image_processed_url} alt="Folha processada" className="rounded-t-xl w-full object-cover shadow-md border" />
                </Card>
            </div>
            <div className="lg:col-span-2 space-y-4">
                 <Card>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-1">Diagnóstico</p>
                        <p className={`text-3xl font-bold ${getLabelColor(analysis.diagnostico_label)}`}>
                            {analysis.diagnostico_label}
                        </p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardContent>
                        <ConfidenceBar value={analysis.diagnostico_confidence} />
                    </CardContent>
                </Card>
                 <Card>
                    <CardContent className="text-sm">
                        <p><strong>Localização:</strong> {analysis.latitude.toFixed(4)}, {analysis.longitude.toFixed(4)}</p>
                        <p><strong>Data:</strong> {new Date(analysis.created_at).toLocaleString()}</p>
                         <p><strong>Tempo de Proc.:</strong> {analysis.processing_time_ms} ms</p>
                    </CardContent>
                </Card>
            </div>
        </div>
        <div className="text-center pt-4">
            <Button onClick={onReset} className="text-lg">Iniciar Nova Análise</Button>
        </div>
    </div>
);

const CameraModal: React.FC<{ isOpen: boolean, onClose: () => void, onCapture: (file: File) => void }> = ({ isOpen, onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [cameraError, setCameraError] = useState<string | null>(null);

    const startCamera = async () => {
        setCameraError(null);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Erro ao acessar a câmera:", err);
            setCameraError("Não foi possível acessar a câmera. Verifique as permissões do navegador e tente novamente.");
        }
    };
    
    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    useEffect(() => {
        if (isOpen) {
            startCamera();
        } else {
            stopCamera();
        }
        return () => stopCamera();
    }, [isOpen]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
            canvasRef.current.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
                    onCapture(file);
                    onClose();
                }
            }, 'image/jpeg', 0.95);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Fotografar Folha" size="lg">
            <div className="relative">
                {cameraError ? (
                    <div className="w-full h-80 flex flex-col items-center justify-center bg-gray-100 rounded-md text-center p-4">
                        <p className="text-red-600 font-semibold">Erro de Câmera</p>
                        <p className="text-gray-600 mt-2">{cameraError}</p>
                    </div>
                ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-auto rounded-md bg-gray-900"></video>
                )}
                <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
            <div className="mt-6 flex justify-center">
                 {!cameraError && (
                     <button 
                        onClick={handleCapture} 
                        className="w-20 h-20 rounded-full bg-white border-4 border-emerald-500 hover:bg-emerald-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 flex items-center justify-center"
                        aria-label="Capturar Foto"
                        title="Capturar Foto"
                    >
                        <div className="w-16 h-16 rounded-full bg-emerald-600"></div>
                    </button>
                 )}
            </div>
        </Modal>
    );
}

const UploadView: React.FC<{ onAnalysisComplete: (analysis: Analysis) => void }> = ({ onAnalysisComplete }) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [location, setLocation] = useState<GeolocationCoordinates | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => setLocation(position.coords),
            () => setError("Permissão de geolocalização negada. Por favor, habilite nas configurações do seu navegador.")
        );
    }, []);
    
    const processFile = (file: File | undefined | null) => {
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setError("O arquivo excede o limite de 5MB.");
                return;
            }
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setError(null);
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => processFile(e.target.files?.[0]);
    const handleCameraCapture = (file: File) => processFile(file);

    const handleSubmit = async () => {
        if (!imageFile || !location || !user) {
            setError("Por favor, selecione uma imagem e garanta que a localização está ativada.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const result = await api.processImage(imageFile, location, user.id);
            onAnalysisComplete(result);
        } catch (err: any) {
            console.error(err);
            setError("Falha ao processar a imagem. Verifique sua conexão e tente novamente.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <>
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={handleCameraCapture} />
            <div className="max-w-2xl mx-auto">
                <Card>
                    <CardContent className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-semibold text-gray-800">Analisar Nova Folha</h2>
                            <p className="text-gray-500 leading-relaxed">Envie uma foto para detectar possíveis doenças.</p>
                        </div>

                         <div className="flex flex-col sm:flex-row gap-4">
                            <label htmlFor="file-upload" className="w-full cursor-pointer flex-1 text-center px-4 py-3 border-2 border-gray-300 border-dashed rounded-md text-emerald-700 font-semibold hover:bg-emerald-50 transition-colors" title="Selecione uma imagem do dispositivo">
                                <div className="flex items-center justify-center">
                                    <UploadIcon /> <span className="ml-2">Escolher Arquivo</span>
                                </div>
                                <input id="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                            </label>
                            <Button onClick={() => setIsCameraOpen(true)} variant="secondary" className="w-full flex-1 flex justify-center items-center" title="Usar câmera do dispositivo">
                                <CameraIcon /> <span className="ml-2">Tirar Foto</span>
                            </Button>
                        </div>

                        {imagePreview && <img src={imagePreview} alt="Preview" className="mt-4 rounded-lg w-full max-h-60 object-contain" />}
                        
                        {error && <p className="text-red-500 text-center text-sm">{error}</p>}
                        
                        <Button onClick={handleSubmit} disabled={!imageFile || !location || isLoading} className="w-full text-lg" title="Iniciar análise da imagem">
                            {isLoading ? <span className="flex items-center justify-center"><Spinner /> Processando...</span> : 'Processar Análise'}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

const MapController: React.FC<{ analysis: Analysis | null, markers: Record<string, L.Marker | null> }> = ({ analysis, markers }) => {
    const map = useMap();

    useEffect(() => {
        // Trigger map resize to ensure it fills container
        map.invalidateSize();
        
        if (analysis) {
            // Zoom closer to see the specific location clearly (level 16)
            map.flyTo([analysis.latitude, analysis.longitude], 16, {
                animate: true,
                duration: 1.2,
            });

            // Safely open popup after a short delay to ensure map is moving/positioned
            const marker = markers[analysis.id];
            if (marker) {
                const openTimeout = setTimeout(() => {
                    marker.openPopup();
                }, 500); // Delay to allow flyTo to start
                
                return () => clearTimeout(openTimeout);
            }
        }
    }, [analysis, map, markers]);

    return null;
};

const HistoryMapMarker: React.FC<{ 
    analysis: Analysis; 
    isSelected: boolean;
    onMarkerMount: (marker: L.Marker) => void;
}> = ({ analysis, isSelected, onMarkerMount }) => {
    // Explicitly select the icon based on the selected state
    const icon = isSelected ? selectedPotatoIcon : potatoIcon;
    // Ensure selected marker stays on top
    const zIndexOffset = isSelected ? 1000 : 0;

    return (
        <Marker 
            ref={(el) => { if (el) onMarkerMount(el); }}
            position={[analysis.latitude, analysis.longitude]} 
            icon={icon}
            zIndexOffset={zIndexOffset}
        >
            <Popup>
                <div className="font-sans">
                    <img src={analysis.image_original_url} alt="Thumbnail" className="w-full h-auto rounded-md mb-2" />
                    <p className={`font-bold text-base ${getLabelColor(analysis.diagnostico_label)}`}>
                        {analysis.diagnostico_label}
                    </p>
                    <p className="text-sm">Confiança: {(analysis.diagnostico_confidence * 100).toFixed(1)}%</p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(analysis.created_at).toLocaleString()}</p>
                </div>
            </Popup>
        </Marker>
    );
};


const HistoryView: React.FC = () => {
    const [history, setHistory] = useState<Analysis[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
    const { user } = useAuth();
    const markerRefs = useRef<Record<string, L.Marker | null>>({});

    useEffect(() => {
        const fetchHistory = async () => {
            if (user) {
                try {
                    const data = await api.getHistory(user.id);
                    setHistory(data);
                    if (data.length > 0) setSelectedAnalysis(data[0]);
                } catch (error) {
                    console.error("Falha ao buscar histórico", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchHistory();
    }, [user]);
    
    useEffect(() => {
        return () => { markerRefs.current = {}; };
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>;
    }
    
    const validAnalyses = history.filter(a => a.latitude && a.longitude);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-semibold text-gray-800 flex items-center"><MapIcon/><span className="ml-2">Mapa de Análises</span></h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-14rem)] min-h-[500px]">
                <div className="lg:col-span-1 overflow-y-auto pr-2 space-y-3 max-h-[400px] lg:max-h-full">
                     {history.length === 0 ? (
                        <Card><CardContent><p>Nenhum histórico de análise encontrado.</p></CardContent></Card>
                    ) : (
                        history.map(analysis => (
                             <Card 
                                key={analysis.id} 
                                className={`cursor-pointer transition-all duration-200 ${selectedAnalysis?.id === analysis.id ? 'ring-2 ring-emerald-500 shadow-xl border border-emerald-500 bg-emerald-50' : 'hover:shadow-lg hover:-translate-y-1'}`}
                                onClick={() => setSelectedAnalysis(analysis)}
                                title="Ver detalhes e localização"
                            >
                                <div className="flex">
                                    <img className="h-28 w-28 object-cover" src={analysis.image_original_url} alt="Folha original"/>
                                    <div className="p-3 flex flex-col justify-between">
                                        <div>
                                            <p className={`font-bold text-base ${getLabelColor(analysis.diagnostico_label)}`}>
                                                {analysis.diagnostico_label}
                                            </p>
                                            <p className="text-sm text-gray-600">Confiança: {(analysis.diagnostico_confidence * 100).toFixed(1)}%</p>
                                        </div>
                                        <p className="text-xs text-gray-400">{new Date(analysis.created_at).toLocaleString()}</p>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
                <div className="lg:col-span-2 h-[400px] lg:h-full">
                    <Card className="h-full relative">
                         {/* Map Container needs explicit height in CSS or style */}
                         <div className="h-full w-full rounded-xl overflow-hidden relative">
                            <MapContainer center={[-15.79, -47.88]} zoom={4} style={{ height: '100%', width: '100%' }}>
                                <MapController analysis={selectedAnalysis} markers={markerRefs.current} />
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                {validAnalyses.map(analysis => (
                                    <HistoryMapMarker 
                                        key={analysis.id}
                                        analysis={analysis}
                                        isSelected={selectedAnalysis?.id === analysis.id}
                                        onMarkerMount={(marker) => {
                                            markerRefs.current[analysis.id] = marker;
                                        }}
                                    />
                                ))}
                            </MapContainer>
                         </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};


const UserDashboard: React.FC = () => {
    const [view, setView] = useState<'upload' | 'history' | 'result'>('upload');
    const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);

    const handleAnalysisComplete = (analysis: Analysis) => {
        setCurrentAnalysis(analysis);
        setView('result');
    };
    
    const resetView = () => {
        setCurrentAnalysis(null);
        setView('upload');
    }
    
    const handleNavClick = (v: 'upload' | 'history') => {
        setView(v);
    }

    const renderContent = () => {
        // Reset current analysis if navigating away from result view
        if (view !== 'result' && currentAnalysis) {
             setCurrentAnalysis(null);
        }

        switch (view) {
            case 'upload':
                return <UploadView onAnalysisComplete={handleAnalysisComplete} />;
            case 'result':
                return currentAnalysis && <AnalysisResult analysis={currentAnalysis} onReset={resetView} />;
            case 'history':
                return <HistoryView />;
            default:
                return null;
        }
    };
    
    const activeViewForNav = view === 'result' ? 'upload' : view;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header onNavClick={handleNavClick} activeView={activeViewForNav} />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default UserDashboard;
