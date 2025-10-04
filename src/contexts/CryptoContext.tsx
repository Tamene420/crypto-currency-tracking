import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { CryptoCurrency, GlobalMarketData } from '../types/crypto';
import { getCryptoList, getGlobalMarketData } from '../utils/api';

interface CryptoState {
  cryptocurrencies: CryptoCurrency[];
  globalData: GlobalMarketData | null;
  loading: boolean;
  error: string | null;
  watchlist: string[];
  searchTerm: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  selectedTimeframe: string;
  theme: 'light' | 'dark';
}

type CryptoAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CRYPTOCURRENCIES'; payload: CryptoCurrency[] }
  | { type: 'SET_GLOBAL_DATA'; payload: GlobalMarketData }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_TO_WATCHLIST'; payload: string }
  | { type: 'REMOVE_FROM_WATCHLIST'; payload: string }
  | { type: 'SET_SEARCH_TERM'; payload: string }
  | { type: 'SET_SORT'; payload: { sortBy: string; sortOrder: 'asc' | 'desc' } }
  | { type: 'SET_TIMEFRAME'; payload: string }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_WATCHLIST'; payload: string[] };

const initialState: CryptoState = {
  cryptocurrencies: [],
  globalData: null,
  loading: true,
  error: null,
  watchlist: JSON.parse(localStorage.getItem('crypto-watchlist') || '[]'),
  searchTerm: '',
  sortBy: 'market_cap_rank',
  sortOrder: 'asc',
  selectedTimeframe: '24h',
  theme: (localStorage.getItem('crypto-theme') as 'light' | 'dark') || 'dark',
};

function cryptoReducer(state: CryptoState, action: CryptoAction): CryptoState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CRYPTOCURRENCIES':
      return { ...state, cryptocurrencies: action.payload, loading: false };
    case 'SET_GLOBAL_DATA':
      return { ...state, globalData: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'ADD_TO_WATCHLIST':
      return { ...state, watchlist: [...state.watchlist, action.payload] };
    case 'REMOVE_FROM_WATCHLIST':
      return { ...state, watchlist: state.watchlist.filter(id => id !== action.payload) };
    case 'SET_SEARCH_TERM':
      return { ...state, searchTerm: action.payload };
    case 'SET_SORT':
      return { ...state, sortBy: action.payload.sortBy, sortOrder: action.payload.sortOrder };
    case 'SET_TIMEFRAME':
      return { ...state, selectedTimeframe: action.payload };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'SET_WATCHLIST':
      return { ...state, watchlist: action.payload };
    default:
      return state;
  }
}

const CryptoContext = createContext<{
  state: CryptoState;
  dispatch: React.Dispatch<CryptoAction>;
} | null>(null);

export function CryptoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cryptoReducer, initialState);

  useEffect(() => {
    localStorage.setItem('crypto-watchlist', JSON.stringify(state.watchlist));
  }, [state.watchlist]);

  useEffect(() => {
    localStorage.setItem('crypto-theme', state.theme);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const [cryptoData, globalData] = await Promise.all([
          getCryptoList(),
          getGlobalMarketData()
        ]);
        dispatch({ type: 'SET_CRYPTOCURRENCIES', payload: cryptoData });
        dispatch({ type: 'SET_GLOBAL_DATA', payload: globalData });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch cryptocurrency data' });
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <CryptoContext.Provider value={{ state, dispatch }}>
      {children}
    </CryptoContext.Provider>
  );
}

export function useCrypto() {
  const context = useContext(CryptoContext);
  if (!context) {
    throw new Error('useCrypto must be used within a CryptoProvider');
  }
  return context;
}