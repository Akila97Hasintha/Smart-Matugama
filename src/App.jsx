import React from 'react';
import { HashRouter } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import { MainLayout } from './components/layout/MainLayout';
import { ScrollToTop } from './routes/ScrollToTop';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ComplaintProvider>
          <HashRouter>
            <ScrollToTop />
            <MainLayout>
              <AppRoutes />
            </MainLayout>
          </HashRouter>
        </ComplaintProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
