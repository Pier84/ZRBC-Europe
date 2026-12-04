import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ZoomModal } from './components/ZoomModal';
import { ChangePasswordModal } from './components/auth/ChangePasswordModal';

// Redesigned Views
import { PublicHome } from './components/public/PublicHome';
import { PublicProgramme } from './components/public/PublicProgramme';
import { PublicMaterials } from './components/public/PublicMaterials';
import { PublicStudentsRoster } from './components/public/PublicStudentsRoster';
import { PublicAdmissions } from './components/public/PublicAdmissions';
import { PublicContact } from './components/public/PublicContact';
import { EspaceInscrits } from './components/portal/EspaceInscrits';

function MainApp() {
  const [currentView, setCurrentView] = useState<string>('home');
  const [isZoomModalOpen, setIsZoomModalOpen] = useState<boolean>(false);

  const { currentUser, isChangePasswordOpen, setIsChangePasswordOpen } = useApp();

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return (
          <PublicHome
            setCurrentView={setCurrentView}
            onOpenZoomModal={() => setIsZoomModalOpen(true)}
            onOpenAuthModal={() => setCurrentView('espace')}
          />
        );
      case 'programme':
        return (
          <PublicProgramme
            setCurrentView={setCurrentView}
            onOpenZoomModal={() => setIsZoomModalOpen(true)}
          />
        );
      case 'materiel':
        return <PublicMaterials />;
      case 'inscrits':
        return <PublicStudentsRoster onOpenAuthModal={() => setCurrentView('espace')} />;
      case 'admissions':
        return (
          <PublicAdmissions
            setCurrentView={setCurrentView}
            onOpenAuthModal={() => setCurrentView('espace')}
          />
        );
      case 'contact':
        return <PublicContact />;
      case 'espace':
        return (
          <EspaceInscrits
            onOpenZoomModal={() => setIsZoomModalOpen(true)}
          />
        );
      default:
        return (
          <PublicHome
            setCurrentView={setCurrentView}
            onOpenZoomModal={() => setIsZoomModalOpen(true)}
            onOpenAuthModal={() => setCurrentView('espace')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenZoomModal={() => setIsZoomModalOpen(true)}
        onOpenAuthModal={() => setCurrentView('espace')}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {renderCurrentView()}
      </main>

      {/* Institutional Footer */}
      <Footer
        setCurrentView={setCurrentView}
        onOpenZoomModal={() => setIsZoomModalOpen(true)}
      />

      {/* Instant Direct Zoom Session Modal */}
      <ZoomModal
        isOpen={isZoomModalOpen}
        onClose={() => setIsZoomModalOpen(false)}
      />

      {/* Password Reset Modal for Students / First Login */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        isFirstLogin={currentUser?.mustChangePassword}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
