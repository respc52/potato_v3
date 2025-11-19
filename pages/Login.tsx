
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, CardContent, Input } from '../components/common';
import { 
    FeatureAiIcon, 
    FeatureResultIcon, 
    FeatureMapIcon, 
    FeatureUploadIcon, 
    FeatureHistoryIcon, 
    FeatureDashboardIcon 
} from '../components/icons';
import DatabaseWithRestApi from '../components/DatabaseWithRestApi';
import { GlowCard } from '../components/GlowCard';

const FeatureCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <GlowCard glowColor="green" customSize className="flex flex-col items-center text-center p-6 h-full bg-white/60">
        <div className="relative z-10 flex flex-col items-center h-full w-full">
             <div className="flex justify-center items-center mb-4 text-emerald-600 bg-emerald-50 p-4 rounded-full shadow-sm border border-emerald-100">
                {icon}
            </div>
            <h3 className="text-lg font-bold mb-3 text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{children}</p>
        </div>
    </GlowCard>
);

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    // Garante que os campos estejam limpos toda vez que a página de login for carregada
    useEffect(() => {
        setUsername('');
        setPassword('');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await login(username, password);
        } catch (err: any) {
            setError(err.message || 'Usuário ou senha inválidos.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
                    <div className="flex items-center">
                         <img src="https://img.icons8.com/color/48/000000/potato.png" alt="Ícone Batata" className="h-8 w-8"/>
                         <h1 className="text-xl font-bold text-emerald-700 ml-2">NexusImage</h1>
                    </div>
                     <a href="#login" className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
                        Acessar
                    </a>
                </nav>
            </header>
            
            <main>
                {/* Hero Section */}
                <section className="py-12 px-4 bg-emerald-50 overflow-hidden">
                    <div className="container mx-auto grid md:grid-cols-2 gap-12 items-center">
                        <div className="flex flex-col items-center md:items-start">
                             <div className="w-full max-w-[500px] mb-8 md:mb-0">
                                <DatabaseWithRestApi 
                                    title="NexusImage AI Core"
                                    circleText="AI"
                                    badgeTexts={{ first: "UPLOAD", second: "ANALYZE", third: "DETECT", fourth: "STORE" }}
                                    buttonTexts={{ first: "NexusImage", second: "Diagnósticos" }}
                                    lightColor="#10B981"
                                />
                            </div>
                            <div className="text-center md:text-left mt-4">
                                <h1 className="text-4xl md:text-5xl font-bold text-emerald-800 leading-tight">Diagnóstico Rápido para suas Folhas de Batata.</h1>
                                <p className="mt-4 text-lg text-gray-600 leading-relaxed">Use o poder da Inteligência Artificial para identificar doenças em segundos. Envie uma foto e proteja sua plantação.</p>
                            </div>
                        </div>
                        <div id="login" className="w-full">
                            <Card className="w-full max-w-md mx-auto">
                                <CardContent>
                                    <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Acessar NexusImage</h2>
                                    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                                        <Input 
                                            id="username" 
                                            label="Usuário" 
                                            type="text" 
                                            value={username} 
                                            onChange={(e) => setUsername(e.target.value)} 
                                            required 
                                            placeholder="ex: user01" 
                                            autoComplete="off"
                                            className="bg-slate-800 !text-white border-slate-700 placeholder-gray-400 focus:ring-emerald-500 focus:border-emerald-500"
                                        />
                                        <Input 
                                            id="password" 
                                            label="Senha" 
                                            type="password" 
                                            value={password} 
                                            onChange={(e) => setPassword(e.target.value)} 
                                            required 
                                            placeholder="ex: 123456" 
                                            autoComplete="new-password"
                                            className="bg-slate-800 !text-white border-slate-700 placeholder-gray-400 focus:ring-emerald-500 focus:border-emerald-500"
                                        />
                                        {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded border border-red-200">{error}</p>}
                                        <Button type="submit" className="w-full" disabled={loading}>
                                            {loading ? 'Entrando...' : 'Entrar'}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>
                
                {/* How it Works Section */}
                <section id="how-it-works" className="py-20 px-4">
                    <div className="container mx-auto text-center">
                        <h2 className="text-3xl font-bold mb-2">Como Funciona?</h2>
                        <p className="text-gray-600 mb-12 max-w-2xl mx-auto">Em três passos simples, você obtém um diagnóstico preciso para tomar as melhores decisões.</p>
                        <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard icon={<FeatureUploadIcon />} title="1. Envie uma Foto">Envie uma imagem nítida da folha de batata que deseja analisar, diretamente do seu celular ou computador.</FeatureCard>
                            <FeatureCard icon={<FeatureAiIcon />} title="2. Análise por IA">Nossa Inteligência Artificial processa a imagem, comparando-a com milhares de exemplos para identificar padrões de doenças.</FeatureCard>
                            <FeatureCard icon={<FeatureResultIcon />} title="3. Receba o Resultado">Receba um diagnóstico instantâneo com o nome da doença, nível de confiança e a localização da análise.</FeatureCard>
                        </div>
                    </div>
                </section>

                 {/* Features Section */}
                <section id="features" className="py-20 px-4 bg-gray-100">
                    <div className="container mx-auto text-center">
                        <h2 className="text-3xl font-bold mb-12">Recursos da Plataforma</h2>
                         <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard icon={<FeatureMapIcon />} title="Mapeamento Geográfico">Visualize todas as suas análises em um mapa interativo, ajudando a identificar focos de doenças.</FeatureCard>
                            <FeatureCard icon={<FeatureHistoryIcon />} title="Histórico Completo">Acesse o histórico de todas as suas análises, com filtros por data e diagnóstico, para um acompanhamento detalhado.</FeatureCard>
                            <FeatureCard icon={<FeatureDashboardIcon />} title="Dashboard Admin">Administradores têm acesso a um painel completo com estatísticas, gráficos e gerenciamento de usuários.</FeatureCard>
                        </div>
                    </div>
                </section>
            </main>
            <footer className="bg-gray-800 text-white py-6 px-4">
                 <div className="container mx-auto text-center text-sm">
                    <p>&copy; {new Date().getFullYear()} NexusImage. Todos os direitos reservados.</p>
                </div>
            </footer>
        </div>
    );
};

export default LoginPage;
