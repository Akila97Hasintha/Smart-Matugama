import React from 'react';
import { BrowserRouter } from 'react-router-dom';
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
          <BrowserRouter>
            <ScrollToTop />
            <MainLayout>
              <AppRoutes />
            </MainLayout>
          </BrowserRouter>
        </ComplaintProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
