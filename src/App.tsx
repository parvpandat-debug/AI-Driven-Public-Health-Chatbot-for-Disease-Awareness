import { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import DisclaimerBanner from './components/DisclaimerBanner';
import HospitalModal from './components/HospitalModal';
import { Language } from './types';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [isHospitalModalOpen, setIsHospitalModalOpen] = useState(false);

  function handleTopicSelect(prompt: string, topicId: string) {
    setActiveTopic(topicId);
    setPendingPrompt(prompt);
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden font-sans">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        onOpenHospitals={() => setIsHospitalModalOpen(true)}
      />
      <DisclaimerBanner language={language} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          language={language}
          onTopicSelect={handleTopicSelect}
          activeTopic={activeTopic}
          onOpenHospitals={() => setIsHospitalModalOpen(true)}
        />
        <main className="flex-1 overflow-hidden">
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
