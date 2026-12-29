import React, { useState, useEffect } from 'react';
import { AntigravityDesktopIde } from './components/antigravity/AntigravityDesktopIde';
import { CockpitView } from './components/CockpitView';
import { CompilersView } from './components/CompilersView';
import { GovernanceView } from './components/GovernanceView';
import { HardwareLedgerView } from './components/HardwareLedgerView';
import { ToolboxView } from './components/ToolboxView';
import { DepartmentsView } from './components/DepartmentsView';
import { GateApproverView } from './components/GateApproverView';
import { ContinuumView } from './components/ContinuumView';
import { UnifiedSessionView } from './components/UnifiedSessionView';
import { Header, NavTab } from './components/Header';
import { ReportModal } from './components/ReportModal';
import { OpsEcosystemLanding } from './components/OpsEcosystemLanding';
import {
  initialCoreBackend4,
  initialCapabilities,
  initialSecurityPosture,
  initialDepartments,
  initialToolboxMeetings,
  initialContinuumManifest,
  sampleInboxMessages,
} from './data/initialData';
import { CommandMessage, GateApprovalRequest, ToolboxMeeting } from './types';

export function OpsConsoleWorkspace({ onBackToEcosystem }: { onBackToEcosystem?: () => void }) {
  const [activeTab, setActiveTab] = useState<NavTab>('antigravity_ide');
  const [activeMission, setActiveMission] = useState<ToolboxMeeting>(initialToolboxMeetings[0]);

  // Messages with local storage persistence
  const [messages, setMessages] = useState<CommandMessage[]>(() => {
    try {
      const stored = localStorage.getItem('veklom_inbox_messages');
      return stored ? JSON.parse(stored) : sampleInboxMessages;
    } catch {
      return sampleInboxMessages;
    }
  });

  // Pending gate approval request
  const [pendingGateRequest, setPendingGateRequest] = useState<GateApprovalRequest | null>(null);

  // Report Modal state
  const [modalTitle, setModalTitle] = useState<string>('');
  const [modalData, setModalData] = useState<unknown>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Listen to hash changes if someone navigates with `#gate`, `#compilers`, etc.
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#r=')) {
        setActiveTab('gate');
      } else if (hash === '#gate') {
        setActiveTab('gate');
      } else if (hash === '#ide' || hash === '#antigravity' || hash === '#antigravity_ide' || !hash) {
        setActiveTab('antigravity_ide');
      } else if (hash === '#unified' || hash === '#unified_session') {
        setActiveTab('unified_session');
      } else if (hash === '#cockpit') {
        setActiveTab('cockpit');
      } else if (hash === '#compilers') {
        setActiveTab('compilers');
      } else if (hash === '#governance') {
        setActiveTab('governance');
      } else if (hash === '#hardware_ledger') {
        setActiveTab('hardware_ledger');
      } else if (hash === '#toolbox') {
        setActiveTab('toolbox');
      } else if (hash === '#departments') {
        setActiveTab('departments');
      } else if (hash === '#continuum') {
        setActiveTab('continuum');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleSendMessage = (text: string, risk: 'low' | 'medium' | 'high' | 'critical', requiresApproval: boolean) => {
    const newMsg: CommandMessage = {
      id: 'cmd-' + Math.random().toString(36).substring(2, 8),
      createdAt: new Date().toISOString(),
      from: 'founder-operator',
      to: 'command-desk',
      text,
      risk,
      requiresApproval,
      status: 'queued',
    };

    const updated = [newMsg, ...messages];
    setMessages(updated);
    try {
      localStorage.setItem('veklom_inbox_messages', JSON.stringify(updated));
    } catch {
      // storage unavailable
    }
  };

  const handleInitiateGateApproval = (req: GateApprovalRequest) => {
    setPendingGateRequest(req);
    setActiveTab('gate');
  };

  const handleApprovalSuccess = (requestId: string, token: string) => {
    setMessages((prev) => {
      const updated = prev.map((msg) =>
        msg.id === requestId
          ? { ...msg, status: 'approved' as const, token }
          : msg
      );
      try {
        localStorage.setItem('veklom_inbox_messages', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleOpenReport = (title: string, data: unknown) => {
    setModalTitle(title);
    setModalData(data);
    setIsModalOpen(true);
  };

  const queuedCount = messages.filter((m) => m.status === 'queued').length;

  // Primary Experience: When on 'antigravity_ide', render the full-bleed Antigravity Desktop IDE
  if (activeTab === 'antigravity_ide') {
    return (
      <div className="relative w-screen h-screen overflow-hidden">
        <AntigravityDesktopIde />
        
        {/* Discreet bottom-left toggle to access Command Ops Cockpit or Ecosystem */}
        <div className="fixed bottom-2 left-2 z-30 flex items-center gap-2">
          {onBackToEcosystem && (
            <button
              onClick={onBackToEcosystem}
              className="px-2 py-1 bg-[#0B1219] border border-[#1E3345] text-[10px] font-mono text-[#22D3EE] hover:border-[#22D3EE] rounded shadow-lg cursor-pointer"
            >
              ← Ecosystem
            </button>
          )}
          <button
            onClick={() => setActiveTab('cockpit')}
            className="opacity-20 hover:opacity-100 transition-opacity px-2 py-1 bg-[#1a1e26] border border-[#2d3545] text-[10px] font-mono text-[#8b949e] hover:text-[#66e3c4] rounded shadow-lg"
            title="Switch to Ops Command Cockpit"
          >
            Switch to Ops Matrix
          </button>
        </div>
      </div>
    );
  }

  // Secondary/Admin View: Full Ops Command Cockpit and Continuum
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0e13]">
      {onBackToEcosystem && (
        <div className="bg-[#0B1219] border-b border-[#1E3345] px-4 py-1.5 flex items-center justify-between text-xs font-mono">
          <span className="text-[#94A3B8]">VEKLOM OPS COMMAND · PUBLIC SHOWCASE</span>
          <button
            type="button"
            onClick={onBackToEcosystem}
            className="px-2.5 py-0.5 border border-[#1E3345] hover:border-[#22D3EE] text-[#22D3EE] rounded cursor-pointer"
          >
            ← Ecosystem Landing
          </button>
        </div>
      )}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        version="0.2.0"
        branch="main"
        commit="a8f3b92"
        isDirty={false}
        queuedCount={queuedCount}
      />

      <main id="main" className="flex-1 max-w-[1450px] w-full mx-auto px-4 sm:px-7 pt-6">
        {activeTab === 'unified_session' && (
          <UnifiedSessionView onOpenReport={handleOpenReport} />
        )}

        {activeTab === 'cockpit' && (
          <CockpitView
            branch="main"
            commit="a8f3b92"
            isDirty={false}
            activeMission={activeMission}
            allMissions={initialToolboxMeetings}
            onSelectMission={setActiveMission}
            coreBackend4={initialCoreBackend4}
            capabilities={initialCapabilities}
            security={initialSecurityPosture}
            departments={initialDepartments}
            messages={messages}
            onSendMessage={handleSendMessage}
            onOpenReport={handleOpenReport}
            onInitiateGateApproval={handleInitiateGateApproval}
          />
        )}

        {activeTab === 'compilers' && <CompilersView />}

        {activeTab === 'governance' && <GovernanceView />}

        {activeTab === 'hardware_ledger' && <HardwareLedgerView />}

        {activeTab === 'toolbox' && (
          <ToolboxView
            missions={initialToolboxMeetings}
            onOpenReport={handleOpenReport}
          />
        )}

        {activeTab === 'departments' && (
          <DepartmentsView
            departments={initialDepartments}
            onOpenReport={handleOpenReport}
          />
        )}

        {activeTab === 'gate' && (
          <GateApproverView
            pendingRequest={pendingGateRequest}
            onClearPendingRequest={() => setPendingGateRequest(null)}
            onApprovalSuccess={handleApprovalSuccess}
          />
        )}

        {activeTab === 'continuum' && (
          <ContinuumView
            manifest={initialContinuumManifest}
            onOpenReport={handleOpenReport}
          />
        )}
      </main>

      <ReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalTitle}
        data={modalData}
      />
    </div>
  );
}

export function App() {
  const [showConsole, setShowConsole] = useState(false);
  if (showConsole) {
    return <OpsConsoleWorkspace onBackToEcosystem={() => setShowConsole(false)} />;
  }
  return <OpsEcosystemLanding onOpenShowcase={() => setShowConsole(true)} />;
}

export default App;
