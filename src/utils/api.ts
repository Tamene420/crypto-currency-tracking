import { CryptoCurrency, ChartData, GlobalMarketData } from '../types/crypto';

const BASE_URL = 'https://api.coingecko.com/api/v3';
const DEMO_BASE_URL = 'https://api.coingecko.com/api/v3';

function getApiKey(): string {
  const apiKey = import.meta.env.VITE_COINGECKO_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.warn('CoinGecko API key not configured. Some requests may fail.');
    return '';
  }
  return apiKey;
}

function buildUrl(endpoint: string, params: Record<string, string> = {}, useDemo = false): string {
  const baseUrl = useDemo ? DEMO_BASE_URL : BASE_URL;
  const url = new URL(`${baseUrl}${endpoint}`);
  
  // Add API key if available
  const apiKey = getApiKey();
  if (apiKey && !useDemo) {
    url.searchParams.set('x_cg_demo_api_key', apiKey);
  }
  
  // Add other parameters
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  
  return url.toString();
}

export async function getCryptoList(limit = 100): Promise<CryptoCurrency[]> {
  try {
    // Try with API key first, then fallback to demo
    let url = buildUrl('/coins/markets', {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: limit.toString(),
      page: '1',
      sparkline: 'true',
      price_change_percentage: '7d,30d'
    });
    
    let response = await fetch(url);
    
    // If first request fails, try demo endpoint
    if (!response.ok) {
      url = buildUrl('/coins/markets', {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: Math.min(limit, 10).toString(), // Demo API has limits
        page: '1',
        sparkline: 'false', // Demo might not support sparkline
        price_change_percentage: '24h'
      }, true);
      
      response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch cryptocurrency data from both API and demo endpoints');
      }
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching crypto list:', error);
    throw error;
  }
}

export async function getCryptoChart(id: string, days = '7'): Promise<ChartData> {
  try {
    let url = buildUrl(`/coins/${id}/market_chart`, {
      vs_currency: 'usd',
      days: days,
      interval: days === '1' ? 'hourly' : 'daily'
    });
    
    let response = await fetch(url);
    
    // If first request fails, try demo endpoint
    if (!response.ok) {
      url = buildUrl(`/coins/${id}/market_chart`, {
        vs_currency: 'usd',
        days: Math.min(parseInt(days), 7).toString(), // Demo API has limits
        interval: 'daily'
      }, true);
      
      response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch chart data from both API and demo endpoints');
      }
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching chart data:', error);
    throw error;
  }
}

export async function getGlobalMarketData(): Promise<GlobalMarketData> {
  try {
    let url = buildUrl('/global');
    let response = await fetch(url);
    
    // If first request fails, try demo endpoint
    if (!response.ok) {
      url = buildUrl('/global', {}, true);
      response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch global market data from both API and demo endpoints');
      }
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching global data:', error);
    throw error;
  }
}

export async function searchCrypto(query: string): Promise<any[]> {
  try {
    let url = buildUrl('/search', {
      query: query
    });
    
    let response = await fetch(url);
    
    // If first request fails, try demo endpoint
    if (!response.ok) {
      url = buildUrl('/search', {
        query: query
      }, true);
      
      response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to search cryptocurrencies from both API and demo endpoints');
      }
    }
    
    const data = await response.json();
    return data.coins || [];
  } catch (error) {
    console.error('Error searching crypto:', error);
    throw error;
  }
}