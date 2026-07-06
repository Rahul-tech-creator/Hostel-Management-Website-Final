import { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { Dashboard } from '@/pages/Dashboard';
import { Students } from '@/pages/Students';
import { Rooms } from '@/pages/Rooms';
import { Analytics } from '@/pages/Analytics';
import { Reports } from '@/pages/Reports';
import { Settings } from '@/pages/Settings';
import { Login } from '@/pages/Login';
import { useStore } from '@/store/useStore';
import { supabase } from '@/utils/supabase';

function App() {
  const fetchInitialData = useStore((state) => state.fetchInitialData);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      if (session) {
        void fetchInitialData();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session) {
        void fetchInitialData();
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchInitialData]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login />
        <Toaster position="bottom-left" />
      </>
    );
  }

  return (
    <>
      <HashRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </AppLayout>
      </HashRouter>
      <Toaster 
        position="bottom-left" 
        toastOptions={{
          className: 'glass-panel !rounded-xl !border-white/60 !shadow-lg',
          style: {
            background: 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(20px)',
            color: '#0f172a',
            fontWeight: 600,
          },
        }}
      />
    </>
  );
}

export default App;
