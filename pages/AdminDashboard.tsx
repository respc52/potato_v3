
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import type { User, Analysis, SystemLog, OverviewStats } from '../types';
import { Button, Card, CardContent, Spinner, Input, Select, Modal, StatCard } from '../components/common';
import { DashboardIcon, AnalysesIcon, UsersIcon, AuditIcon, LogoutIcon, TotalIcon, HealthyIcon, DiseaseIcon, ClockIcon, MapIcon, MenuIcon } from '../components/icons';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area } from 'recharts';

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


type AdminView = 'overview' | 'analyses' | 'users' | 'audit';

const NavButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        title={label}
        className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            isActive
                ? 'bg-emerald-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
        {icon}
        <span className="ml-3">{label}</span>
    </button>
);

const Sidebar: React.FC<{ activeView: AdminView; setView: (view: AdminView) => void, isSidebarOpen: boolean }> = ({ activeView, setView, isSidebarOpen }) => {
    const { user, logout } = useAuth();
    
    const navItems = [
        { id: 'overview', label: 'Visão Geral e Gráficos', icon: <DashboardIcon /> },
        { id: 'analyses', label: 'Análises e Mapa', icon: <AnalysesIcon /> },
        { id: 'users', label: 'Gestão de Usuários', icon: <UsersIcon /> },
        { id: 'audit', label: 'Log de Auditoria', icon: <AuditIcon /> },
    ];

    return (
        <div className={`fixed lg:relative inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col p-4 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
            <div className="flex items-center mb-8">
                <img src="https://img.icons8.com/color/48/000000/potato.png" alt="Ícone Batata" className="h-8 w-8"/>
                <h1 className="text-xl font-bold text-emerald-700 ml-2">NexusImage Admin</h1>
            </div>
            <nav className="flex-grow space-y-2">
                {navItems.map(item => 
                    <NavButton 
                        key={item.id}
                        label={item.label} 
                        icon={item.icon} 
                        isActive={activeView === item.id}
                        onClick={() => setView(item.id as AdminView)}
                    />
                )}
            </nav>
            <div className="mt-auto">
                 <div className="text-center text-sm text-gray-500 mb-4">
                    Logado como <br/>
                    <span className="font-semibold">{user?.username}</span>
                </div>
                <Button onClick={logout} variant="secondary" className="w-full flex items-center justify-center" title="Sair do sistema">
                    <LogoutIcon />
                    <span className="ml-2">Sair</span>
                </Button>
            </div>
        </div>
    );
};


const OverviewView: React.FC = () => {
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [loading, setLoading] = useState(true);
    const PIE_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, analysesData] = await Promise.all([api.getDashboardOverview(), api.getAllAnalyses()]);
                setStats(statsData);
                setAnalyses(analysesData);
            } catch (error) {
                console.error("Falha ao buscar dados da visão geral", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const chartData = useMemo(() => {
        if (!analyses.length) return { timeSeries: [], diseaseProportion: [], confidence: [], stackedArea: [] };
        
        const analysesSorted = [...analyses].sort((a,b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

        // Disease Proportions (Pie Chart)
        const diseaseCounts = analyses.reduce((acc, curr) => {
            acc[curr.diagnostico_label] = (acc[curr.diagnostico_label] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        const diseaseProportion = Object.entries(diseaseCounts).map(([name, value]) => ({ name, value }));

        // Average Confidence (Bar Chart)
        const confidenceByDisease = analyses.reduce((acc, curr) => {
            if (!acc[curr.diagnostico_label]) acc[curr.diagnostico_label] = { total: 0, count: 0 };
            acc[curr.diagnostico_label]!.total += curr.diagnostico_confidence;
            acc[curr.diagnostico_label]!.count += 1;
            return acc;
        }, {} as Record<string, { total: number; count: number }>);
        const confidence = Object.entries(confidenceByDisease).map(([name, data]) => ({ name, avgConfidence: parseFloat((data.total / data.count * 100).toFixed(1)) }));

        // Stacked Area Chart Data (Cumulative)
        const diseaseNames = [...new Set(analyses.map(a => a.diagnostico_label))];
        
        let cumulativeCounts = Object.fromEntries(diseaseNames.map(d => [d, 0]));
        
        const stackedArea = analysesSorted.map(analysis => {
             const date = new Date(analysis.created_at).toLocaleDateString('pt-BR');
             cumulativeCounts[analysis.diagnostico_label] += 1;
             return {
                 date,
                 ...cumulativeCounts
             };
        });

        return { diseaseProportion, confidence, stackedArea };
    }, [analyses]);


    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    if (!stats) return <p>Não foi possível carregar as estatísticas.</p>;
    
    const diseaseNamesForChart = chartData.diseaseProportion.map(d => d.name);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatCard title="Total de Análises" value={stats.totalAnalyses} icon={<TotalIcon />} />
                <StatCard title="Folhas Saudáveis" value={`${stats.healthyPercentage}%`} icon={<HealthyIcon />} />
                <StatCard title="Mais Detectada" value={stats.topDisease} icon={<DiseaseIcon />} />
                <StatCard title="Tempo Médio Proc." value={`${stats.avgProcessingTime} ms`} icon={<ClockIcon />} />
                <StatCard title="Usuários Ativos (24h)" value={stats.activeUsers24h} icon={<UsersIcon />} />
            </div>

            <Card>
                <CardContent>
                    <h3 className="text-lg font-semibold mb-4">Evolução Cumulativa de Análises</h3>
                     <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={chartData.stackedArea}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                             {diseaseNamesForChart.map((name, index) => (
                                <Area key={name} type="monotone" dataKey={name} stackId="1" stroke={PIE_COLORS[index % PIE_COLORS.length]} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-2">
                    <CardContent>
                        <h3 className="text-lg font-semibold mb-4">Proporção de Doenças</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={chartData.diseaseProportion} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                    {chartData.diseaseProportion.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${value} (${((value as number / analyses.length) * 100).toFixed(1)}%)`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                    <CardContent>
                        <h3 className="text-lg font-semibold mb-4">Confiança Média por Doença</h3>
                         <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData.confidence}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis unit="%" />
                                <Tooltip />
                                <Bar dataKey="avgConfidence" fill="#10B981" name="Confiança Média (%)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const MapController: React.FC<{ analysis: Analysis | null }> = ({ analysis }) => {
    const map = useMap();
    useEffect(() => {
        map.invalidateSize();
        if (analysis) {
            map.flyTo([analysis.latitude, analysis.longitude], 16, { // Zoom in closer
                animate: true,
                duration: 1,
            });
        }
    }, [analysis, map]);
    return null;
};


const AnalysesView: React.FC = () => {
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ disease: '', user: '' });
    const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);

    useEffect(() => {
        api.getAllAnalyses().then(data => {
            setAnalyses(data);
            setLoading(false);
        });
    }, []);

    const filteredAnalyses = useMemo(() => {
        return analyses.filter(analysis => {
            const diseaseMatch = filters.disease === '' || analysis.diagnostico_label === filters.disease;
            const userMatch = filters.user === '' || analysis.username === filters.user;
            return diseaseMatch && userMatch;
        });
    }, [analyses, filters]);
    
    const uniqueDiseases = useMemo(() => Array.from(new Set(analyses.map(a => a.diagnostico_label))).sort(), [analyses]);
    const uniqueUsers = useMemo(() => Array.from(new Set(analyses.map(a => a.username).filter((u): u is string => !!u))).sort(), [analyses]);

    const handleDelete = async (id: string) => {
        if(window.confirm('Tem certeza que deseja excluir esta análise?')){
            await api.deleteAnalysis(id);
            setAnalyses(prev => prev.filter(a => a.id !== id));
        }
    }
    
    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    const validAnalyses = filteredAnalyses.filter(a => a.latitude && a.longitude);

    return (
        <div className="space-y-6">
            <Card className="h-[500px] relative">
                <div className="h-full w-full rounded-xl overflow-hidden">
                    <MapContainer center={[-15.79, -47.88]} zoom={4} style={{ height: '100%', width: '100%' }}>
                        <MapController analysis={selectedAnalysis} />
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {validAnalyses.map(a => (
                            <Marker key={a.id} position={[a.latitude, a.longitude]}>
                                <Popup><strong>{a.diagnostico_label}</strong> por {a.username}</Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </Card>

            <Card>
                <CardContent>
                    <h3 className="text-lg font-semibold mb-4">Todas as Análises</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <Select label="Filtrar por Doença" value={filters.disease} onChange={e => setFilters({...filters, disease: e.target.value})}>
                            <option value="">Todas as Doenças</option>
                            {uniqueDiseases.map(d => <option key={d} value={d}>{d}</option>)}
                        </Select>
                        <Select label="Filtrar por Usuário" value={filters.user} onChange={e => setFilters({...filters, user: e.target.value})}>
                            <option value="">Todos os Usuários</option>
                            {uniqueUsers.map(u => <option key={u} value={u}>{u}</option>)}
                        </Select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Diagnóstico</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Confiança</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                                </tr>
                            </thead>
                             <tbody className="bg-white divide-y divide-gray-200">
                                {filteredAnalyses.map(a => (
                                    <tr 
                                        key={a.id}
                                        className={`cursor-pointer transition-colors ${selectedAnalysis?.id === a.id ? 'bg-emerald-50' : 'hover:bg-gray-50'}`}
                                        onClick={() => setSelectedAnalysis(a)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{a.username}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{a.diagnostico_label}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{(a.diagnostico_confidence * 100).toFixed(1)}%</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(a.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button variant="danger" className="py-1 px-2 text-xs" onClick={(e) => { e.stopPropagation(); handleDelete(a.id); }}>Excluir</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const UsersView: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', role: 'user' as 'user' | 'admin' });

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const data = await api.getAllUsers();
        setUsers(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleStatusChange = async (user: User) => {
        await api.updateUser(user.id, { active: !user.active });
        fetchUsers();
    };

    const handleCreateUser = async () => {
        if (!newUser.username) return;
        try {
             await api.createUser(newUser.username, newUser.role);
             fetchUsers();
             setIsModalOpen(false);
             setNewUser({ username: '', role: 'user' });
        } catch (err) {
            alert('Erro ao criar usuário. Verifique se o email já existe ou contate o suporte.');
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    
    return (
        <Card>
            <CardContent>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Gestão de Usuários</h3>
                    <Button onClick={() => setIsModalOpen(true)}>Adicionar Usuário</Button>
                </div>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Função</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Criado em</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {user.active ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <Button variant="secondary" className="py-1 px-2 text-xs" onClick={() => alert('Função de reset de senha não implementada.')}>Resetar Senha</Button>
                                        <Button variant={user.active ? 'danger' : 'primary'} className="py-1 px-2 text-xs" onClick={() => handleStatusChange(user)}>
                                            {user.active ? 'Desativar' : 'Ativar'}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Adicionar Novo Usuário">
                <div className="space-y-4">
                    <Input label="Nome de Usuário" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
                    <Select label="Função" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as 'user'|'admin'})}>
                        <option value="user">Usuário</option>
                        <option value="admin">Admin</option>
                    </Select>
                    <p className="text-xs text-gray-500">Senha padrão: password123</p>
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                        <Button onClick={handleCreateUser}>Criar</Button>
                    </div>
                </div>
            </Modal>
        </Card>
    );
};

const AuditView: React.FC = () => {
    const [logs, setLogs] = useState<SystemLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getAuditLogs().then(data => {
            setLogs(data);
            setLoading(false);
        });
    }, []);
    
    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;

    return (
        <Card>
            <CardContent>
                <h3 className="text-lg font-semibold mb-4">Log de Auditoria do Sistema</h3>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ação</th>
                                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Detalhes</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {logs.map(log => (
                                <tr key={log.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.username || 'Sistema'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.acao}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.ip}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono text-xs">{JSON.stringify(log.detalhes)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};


const AdminDashboard: React.FC = () => {
    const [view, setView] = useState<AdminView>('overview');
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    const renderContent = () => {
        switch (view) {
            case 'overview': return <OverviewView />;
            case 'analyses': return <AnalysesView />;
            case 'users': return <UsersView />;
            case 'audit': return <AuditView />;
            default: return null;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            <Sidebar activeView={view} setView={setView} isSidebarOpen={isSidebarOpen} />
            <div className="flex-1 flex flex-col">
                <header className="lg:hidden bg-white border-b h-16 flex items-center px-4 justify-between">
                     <h1 className="text-lg font-bold text-emerald-700">Admin</h1>
                    <button onClick={() => setSidebarOpen(true)} className="text-gray-600" title="Abrir Menu">
                        <MenuIcon />
                    </button>
                </header>
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    {renderContent()}
                </main>
            </div>
            {isSidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"></div>}
        </div>
    );
};

export default AdminDashboard;
