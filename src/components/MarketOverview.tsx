import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { useCrypto } from '../contexts/CryptoContext';
import { formatCurrency, formatNumber } from '../utils/helpers';

export function MarketOverview() {
  const { state } = useCrypto();

  if (!state.globalData) return null;

  const marketCapChange = state.globalData.market_cap_change_percentage_24h_usd;
  const totalMarketCap = state.globalData.total_market_cap.usd;
  const totalVolume = state.globalData.total_volume.usd;
  const btcDominance = state.globalData.market_cap_percentage.btc;

  const stats = [
    {
      icon: DollarSign,
      title: 'Total Market Cap',
      value: formatCurrency(totalMarketCap, 'USD', 0),
      change: marketCapChange,
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Activity,
      title: '24h Volume',
      value: formatCurrency(totalVolume, 'USD', 0),
      change: null,
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: TrendingUp,
      title: 'BTC Dominance',
      value: `${btcDominance.toFixed(1)}%`,
      change: null,
      color: 'from-orange-500 to-orange-600',
    },
    {
      icon: Activity,
      title: 'Active Coins',
      value: formatNumber(state.globalData.active_cryptocurrencies),
      change: null,
      color: 'from-emerald-500 to-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative group"
        >
          <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl blur-xl"
            style={{ backgroundImage: `linear-gradient(to right, ${stat.color.split(' ')[0].replace('from-', '')}, ${stat.color.split(' ')[1].replace('to-', '')})` }}
          ></div>
          
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              {stat.change !== null && (
                <div className={`flex items-center space-x-1 ${stat.change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {stat.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm font-medium">
                    {Math.abs(stat.change).toFixed(2)}%
                  </span>
                </div>
              )}
            </div>
            
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {stat.title}
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}