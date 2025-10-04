import React from 'react';
import { motion } from 'framer-motion';
import { Star, TrendingUp, TrendingDown, X } from 'lucide-react';
import { useCrypto } from '../contexts/CryptoContext';
import { formatCurrency, getPercentageColor } from '../utils/helpers';

export function Watchlist() {
  const { state, dispatch } = useCrypto();

  const watchlistCryptos = state.cryptocurrencies.filter(crypto =>
    state.watchlist.includes(crypto.id)
  );

  const removeFromWatchlist = (cryptoId: string) => {
    dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: cryptoId });
  };

  if (watchlistCryptos.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-lg text-center"
      >
        <Star className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Your Watchlist is Empty
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Click the star icon next to any cryptocurrency to add it to your watchlist.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-2">
        <Star className="h-5 w-5 text-yellow-500" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          My Watchlist ({watchlistCryptos.length})
        </h2>
      </div>

      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {watchlistCryptos.map((crypto, index) => (
          <motion.div
            key={crypto.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={crypto.image}
                  alt={crypto.name}
                  className="w-10 h-10 rounded-full"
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

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(crypto.current_price)}
                  </p>
                  <div className={`flex items-center justify-end space-x-1 text-sm ${getPercentageColor(crypto.price_change_percentage_24h)}`}>
                    {crypto.price_change_percentage_24h > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>
                      {crypto.price_change_percentage_24h > 0 ? '+' : ''}
                      {crypto.price_change_percentage_24h.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => removeFromWatchlist(crypto.id)}
                  className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}