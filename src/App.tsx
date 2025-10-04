import React from 'react';
import { CryptoProvider, useCrypto } from './contexts/CryptoContext';
import { Header } from './components/Header';
import { MarketOverview } from './components/MarketOverview';
import { CryptoTable } from './components/CryptoTable';
import { Watchlist } from './components/Watchlist';
import { LoadingSpinner } from './components/LoadingSpinner';

function AppContent() {
  const { state } = useCrypto();

  if (state.loading && state.cryptocurrencies.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      state.theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
    }`}>
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <MarketOverview />
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <CryptoTable />
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Watchlist />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <CryptoProvider>
      <AppContent />
    </CryptoProvider>
  );
}

export default App;