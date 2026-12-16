import { useState } from 'react';
import { Loader2, ShieldPlus } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import DisclaimerBanner from './components/DisclaimerBanner';
import HospitalModal from './components/HospitalModal';
import AuthScreen from './components/AuthScreen';
import { useAuth } from './hooks/useAuth';
import { Language } from './types';

export default function App() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [language, setLanguage] = useState<Language>('en');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [isHospitalModalOpen, setIsHospitalModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  function handleTopicSelect(prompt: string, topicId: string) {
    setActiveTopic(topicId);
    setPendingPrompt(prompt);
  }

  async function handleLogout() {
    setPendingPrompt(null);
    setActiveTopic(null);
    setIsHospitalModalOpen(false);
    setIsMobileSidebarOpen(false);
    await logout();
  }

  if (isLoading) {
    return (
      <div className="h-[100dvh] flex flex-col items-center justify-center bg-slate-50 gap-3 text-teal-800 px-4">
        <div className="w-12 h-12 bg-teal-700 rounded-2xl flex items-center justify-center shadow-md">
          <ShieldPlus size={24} className="text-white" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 size={16} className="animate-spin text-teal-600" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthScreen language={language} onLanguageChange={setLanguage} />;
  }

  return (
    <div key={user.id} className="h-[100dvh] flex flex-col bg-slate-50 overflow-hidden font-sans">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        onOpenHospitals={() => setIsHospitalModalOpen(true)}
        onToggleMobileMenu={() => setIsMobileSidebarOpen(v => !v)}
        user={user}
        onLogout={handleLogout}
      />
      <DisclaimerBanner language={language} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          language={language}
          onTopicSelect={handleTopicSelect}
          activeTopic={activeTopic}
          onOpenHospitals={() => setIsHospitalModalOpen(true)}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />
        <main className="flex-1 min-w-0 overflow-hidden">
          <ChatWindow
            language={language}
            pendingPrompt={pendingPrompt}
            onPromptConsumed={() => setPendingPrompt(null)}
            onOpenHospitals={() => setIsHospitalModalOpen(true)}
          />
        </main>
      </div>

      <HospitalModal
        isOpen={isHospitalModalOpen}
        onClose={() => setIsHospitalModalOpen(false)}
        language={language}
        onAskAboutHospital={prompt => setPendingPrompt(prompt)}
      />
    </div>
  );
}
