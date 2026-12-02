import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Info,
  Menu,
  MessageSquare,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { AboutView } from './components/AboutView';
import { FarmerChatView } from './components/FarmerChatView';
import { FarmerEntryStep } from './components/FarmerEntryStep';
import { FarmersToolsView } from './components/FarmersToolsView';
import { KrishiLogo } from './components/KrishiLogo';
import { OfficerEscalationView } from './components/OfficerEscalationView';
import { apiFetch } from './utils/api';
import {
  DEFAULT_ARTICLES,
  DEFAULT_CROPS,
  DEFAULT_DISTRICTS,
  DEFAULT_MANDI_RATES,
  DEFAULT_SEASONS,
  DEFAULT_SOILS,
  findOfficerLocally,
  getCachedFarmers,
  saveCachedFarmers,
} from './utils/localFallback';
import type {
  FarmerProfile,
  KnowledgeArticle,
  MandiRateItem,
  OfficerProfile,
  SupportedLanguage,
} from './types';

type ActiveTab = 'chat' | 'farmers' | 'escalations' | 'about';

interface KnowledgeResponse {
  districts: string[];
  crops: string[];
  seasons: string[];
  soils: string[];
  articles: KnowledgeArticle[];
  mandiRates: MandiRateItem[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [knowledgeData, setKnowledgeData] = useState<KnowledgeResponse>({
    districts: DEFAULT_DISTRICTS,
    crops: DEFAULT_CROPS,
    seasons: DEFAULT_SEASONS,
    soils: DEFAULT_SOILS,
    articles: DEFAULT_ARTICLES,
    mandiRates: DEFAULT_MANDI_RATES,
  });

  // Farmer session (independent from Krishi Officer session)
  const [farmers, setFarmers] = useState<FarmerProfile[]>(() => getCachedFarmers());
  const [activeFarmer, setActiveFarmer] = useState<FarmerProfile | null>(() => {
    const savedId = localStorage.getItem('krishisahayak_active_farmer');
    if (!savedId) return null;
    return getCachedFarmers().find((f) => f.id === savedId) || null;
  });
  const [chatSessionReady, setChatSessionReady] = useState(false);
  const [sessionContext, setSessionContext] = useState<{
    crop: string;
    district: string;
    season: string;
    soilType: string;
    language: SupportedLanguage;
  } | null>(null);

  // Krishi Officer session (separate authentication for Officer Desk)
  const [activeOfficer, setActiveOfficer] = useState<OfficerProfile | null>(() => {
    const savedOfficerId = localStorage.getItem('krishisahayak_active_officer');
    if (!savedOfficerId) return null;
    return findOfficerLocally(savedOfficerId);
  });

  const [escalationRefreshSignal, setEscalationRefreshSignal] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [backendAvailable, setBackendAvailable] = useState(false);

  useEffect(() => {
    apiFetch<KnowledgeResponse>('/api/knowledge')
      .then((data) => {
        if (data?.articles?.length) {
          setKnowledgeData(data);
          setBackendAvailable(true);
        }
      })
      .catch(() => {
        setBackendAvailable(false);
      });

    apiFetch<{ farmers: FarmerProfile[] }>('/api/farmers')
      .then((data) => {
        if (data?.farmers) {
          setFarmers(data.farmers);
          saveCachedFarmers(data.farmers);
          const savedId = localStorage.getItem('krishisahayak_active_farmer');
          if (savedId) {
            const matched = data.farmers.find((f) => f.id === savedId) || null;
            if (matched) {
              setActiveFarmer(matched);
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectFarmer = (farmer: FarmerProfile | null) => {
    setActiveFarmer(farmer);
    if (farmer) {
      localStorage.setItem('krishisahayak_active_farmer', farmer.id);
    } else {
      localStorage.removeItem('krishisahayak_active_farmer');
    }
  };

  const handleOfficerLogin = (officer: OfficerProfile) => {
    setActiveOfficer(officer);
    localStorage.setItem('krishisahayak_active_officer', officer.id);
  };

  const handleOfficerLogout = () => {
    setActiveOfficer(null);
    localStorage.removeItem('krishisahayak_active_officer');
  };

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof MessageSquare }> = [
    { id: 'chat', label: 'Farmer Chatbot', icon: MessageSquare },
    { id: 'farmers', label: 'Farmers & Mandi', icon: Users },
    { id: 'escalations', label: 'Krishi Officer Desk', icon: ClipboardCheck },
    { id: 'about', label: 'About', icon: Info },
  ];

  const activeTitle = navItems.find((n) => n.id === activeTab)?.label || 'Farmer Chatbot';

  const handleNewChat = () => {
    setActiveTab('chat');
    setResetSignal((n) => n + 1);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <KrishiLogo size={26} className="shrink-0" />
            <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              KrishiSahayak
            </span>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div className="font-medium text-slate-700">SIH25076 · Farmer Advisory</div>
          <div>Bhopal, Madhya Pradesh</div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full flex flex-col border-r border-slate-200 z-50">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <KrishiLogo size={24} className="shrink-0" />
                <span className="text-base font-bold text-slate-900">KrishiSahayak</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Madhya Pradesh</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-semibold text-slate-900">{activeTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab === 'chat' && chatSessionReady && (
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                New Chat
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'chat' && !chatSessionReady && (
            <FarmerEntryStep
              districts={knowledgeData.districts}
              crops={knowledgeData.crops}
              seasons={knowledgeData.seasons}
              soils={knowledgeData.soils}
              savedFarmers={farmers}
              initialFarmer={activeFarmer}
              onFarmerCreated={(created) => {
                setFarmers((prev) => {
                  const next = [created, ...prev.filter((f) => f.id !== created.id)];
                  saveCachedFarmers(next);
                  return next;
                });
                handleSelectFarmer(created);
              }}
              onComplete={(result) => {
                handleSelectFarmer(result.farmer);
                setSessionContext({
                  crop: result.crop,
                  district: result.district,
                  season: result.season,
                  soilType: result.soilType,
                  language: result.language,
                });
                setChatSessionReady(true);
              }}
            />
          )}

          {activeTab === 'chat' && chatSessionReady && (
            <FarmerChatView
              districts={knowledgeData.districts}
              crops={knowledgeData.crops}
              seasons={knowledgeData.seasons}
              soils={knowledgeData.soils}
              articles={knowledgeData.articles}
              farmers={farmers}
              activeFarmer={activeFarmer}
              initialContext={sessionContext}
              onSelectFarmer={handleSelectFarmer}
              onSwitchFarmer={() => {
                handleSelectFarmer(null);
                setChatSessionReady(false);
              }}
              onEscalated={() => setEscalationRefreshSignal((n) => n + 1)}
              resetSignal={resetSignal}
              backendAvailable={backendAvailable}
            />
          )}

          {activeTab === 'farmers' && (
            <FarmersToolsView
              districts={knowledgeData.districts}
              crops={knowledgeData.crops}
              soils={knowledgeData.soils}
              farmers={farmers}
              mandiRates={knowledgeData.mandiRates}
              onFarmerSaved={(saved) => {
                setFarmers((prev) => {
                  const next = [saved, ...prev.filter((f) => f.id !== saved.id)];
                  saveCachedFarmers(next);
                  return next;
                });
                handleSelectFarmer(saved);
              }}
              onFarmerDeleted={(id) => {
                setFarmers((prev) => {
                  const next = prev.filter((f) => f.id !== id);
                  saveCachedFarmers(next);
                  return next;
                });
                if (activeFarmer?.id === id) {
                  handleSelectFarmer(null);
                  setChatSessionReady(false);
                }
              }}
              onChatAsFarmer={(farmer) => {
                handleSelectFarmer(farmer);
                setSessionContext({
                  crop: farmer.primaryCrop,
                  district: farmer.district,
                  season: knowledgeData.seasons[0] || 'Rabi (Winter / Nov–Mar)',
                  soilType: farmer.soilType,
                  language: farmer.preferredLanguage,
                });
                setChatSessionReady(true);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'escalations' && (
            <OfficerEscalationView
              refreshSignal={escalationRefreshSignal}
              activeOfficer={activeOfficer}
              onOfficerLogin={handleOfficerLogin}
              onOfficerLogout={handleOfficerLogout}
            />
          )}

          {activeTab === 'about' && <AboutView />}
        </main>
      </div>
    </div>
  );
}
