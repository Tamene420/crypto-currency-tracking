import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Star, TrendingUp, TrendingDown, ChevronUp, ChevronDown, Eye } from 'lucide-react';
import { useCrypto } from '../contexts/CryptoContext';
import { formatCurrency, formatNumber, getPercentageColor, sortCryptoData } from '../utils/helpers';
import { CryptoChart } from './CryptoChart';

export function CryptoTable() {
  const { state, dispatch } = useCrypto();
  const [selectedCoin, setSelectedCoin] = useState<string | null>(null);

  const filteredAndSortedData = useMemo(() => {
    let filtered = state.cryptocurrencies;

    if (state.searchTerm) {
      filtered = filtered.filter(crypto =>
        crypto.name.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(state.searchTerm.toLowerCase())
      );
    }

    return sortCryptoData(filtered, state.sortBy, state.sortOrder);
  }, [state.cryptocurrencies, state.searchTerm, state.sortBy, state.sortOrder]);

  const handleSort = (field: string) => {
    const newOrder = state.sortBy === field && state.sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch({ type: 'SET_SORT', payload: { sortBy: field, sortOrder: newOrder } });
  };

  const toggleWatchlist = (cryptoId: string) => {
    if (state.watchlist.includes(cryptoId)) {
      dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: cryptoId });
    } else {
      dispatch({ type: 'ADD_TO_WATCHLIST', payload: cryptoId });
    }
  };

  const SortButton = ({ field, children }: { field: string; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
    >
      <span>{children}</span>
      {state.sortBy === field && (
        state.sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
      )}
    </button>
  );

  if (state.loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded mb-2"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Market Overview ({filteredAndSortedData.length} coins)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
                <th className="text-left p-4">
                  <SortButton field="market_cap_rank">#</SortButton>
                </th>
                <th className="text-left p-4">
                  <SortButton field="name">Name</SortButton>
                </th>
                <th className="text-right p-4">
                  <SortButton field="current_price">Price</SortButton>
                </th>
                <th className="text-right p-4">
                  <SortButton field="price_change_percentage_24h">24h %</SortButton>
                </th>
                <th className="text-right p-4">
                  <SortButton field="price_change_percentage_7d_in_currency">7d %</SortButton>
                </th>
                <th className="text-right p-4">
                  <SortButton field="market_cap">Market Cap</SortButton>
                </th>
                <th className="text-right p-4">
                  <SortButton field="total_volume">Volume (24h)</SortButton>
                </th>
                <th className="text-center p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedData.map((crypto, index) => (
                <motion.tr
                  key={crypto.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200"
                >
                  <td className="p-4 text-gray-600 dark:text-gray-400 font-medium">
                    {crypto.market_cap_rank}
                  </td>
                  
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={crypto.image}
                        alt={crypto.name}
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {crypto.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
                          {crypto.symbol}
                        </p>
                      </div>
                    </div>
                  </td>
                  
                  <td className="p-4 text-right font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(crypto.current_price)}
                  </td>
                  
                  <td className={`p-4 text-right font-semibold ${getPercentageColor(crypto.price_change_percentage_24h)}`}>
                    <div className="flex items-center justify-end space-x-1">
                      {crypto.price_change_percentage_24h > 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      <span>
                        {crypto.price_change_percentage_24h > 0 ? '+' : ''}
                        {crypto.price_change_percentage_24h.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                  
                  <td className={`p-4 text-right font-semibold ${getPercentageColor(crypto.price_change_percentage_7d_in_currency)}`}>
                    {crypto.price_change_percentage_7d_in_currency ? (
                      <>
                        {crypto.price_change_percentage_7d_in_currency > 0 ? '+' : ''}
                        {crypto.price_change_percentage_7d_in_currency.toFixed(2)}%
                      </>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  
                  <td className="p-4 text-right font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(crypto.market_cap, 'USD', 0)}
                  </td>
                  
                  <td className="p-4 text-right font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(crypto.total_volume, 'USD', 0)}
                  </td>
                  
                  <td className="p-4">
                    <div className="flex items-center justify-center space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleWatchlist(crypto.id)}
                        className={`p-2 rounded-full transition-colors duration-200 ${
                          state.watchlist.includes(crypto.id)
                            ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400'
                        }`}
                      >
                        <Star className="h-4 w-4" fill={state.watchlist.includes(crypto.id) ? 'currentColor' : 'none'} />
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedCoin(selectedCoin === crypto.id ? null : crypto.id)}
                        className="p-2 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors duration-200"
                      >
                        <Eye className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {selectedCoin && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          {(() => {
            const coin = state.cryptocurrencies.find(c => c.id === selectedCoin);
            return coin ? (
              <CryptoChart
                coinId={coin.id}
                coinName={coin.name}
                currentPrice={coin.current_price}
              />
            ) : null;
          })()}
        </motion.div>
      )}
    </div>
  );
}