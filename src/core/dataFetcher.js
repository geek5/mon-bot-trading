const ccxt = require('ccxt');
const CacheManager = require('./cacheManager');

/**
 * Classe pour récupérer les données OHLCV depuis un exchange
 */
class DataFetcher {
  constructor(exchangeName = 'binance', cacheConfig = {}) {
    this.exchange = new ccxt[exchangeName]({
      enableRateLimit: true,
    });
    
    // Initialiser le gestionnaire de cache
    this.cache = new CacheManager({
      enabled: true,
      maxAge: 3600000, // 1 heure
      ...cacheConfig
    });
  }

  /**
   * Récupère les bougies OHLCV pour un symbole et timeframe donnés
   * @param {string} symbol - Paire de trading (ex: 'BTC/USDT')
   * @param {string} timeframe - Timeframe (ex: '1h', '1m', '5m')
   * @param {number} limit - Nombre de bougies à récupérer
   * @param {number} since - Timestamp de début (optionnel)
   * @returns {Array} Tableau de bougies [timestamp, open, high, low, close, volume]
   */
  async fetchCandles(symbol, timeframe, limit = 1000, since = undefined) {
    try {
      // Vérifier le cache d'abord
      const cached = this.cache.get(symbol, timeframe, limit, since);
      if (cached) {
        return cached;
      }

      console.log(`Récupération de ${limit} bougies ${timeframe} pour ${symbol}...`);
      
      // Si limit > 1000, faire plusieurs requêtes
      let ohlcv;
      if (limit > 1000) {
        ohlcv = await this.fetchCandlesMultiple(symbol, timeframe, limit, since);
      } else {
        ohlcv = await this.exchange.fetchOHLCV(symbol, timeframe, since, limit);
        console.log(`✓ ${ohlcv.length} bougies récupérées`);
      }
      
      // Sauvegarder dans le cache
      this.cache.set(symbol, timeframe, limit, since, ohlcv);
      
      return ohlcv;
    } catch (error) {
      console.error(`Erreur lors de la récupération des données: ${error.message}`);
      throw error;
    }
  }

  /**
   * Récupère plus de 1000 bougies en faisant plusieurs requêtes
   * @param {string} symbol - Paire de trading
   * @param {string} timeframe - Timeframe
   * @param {number} totalLimit - Nombre total de bougies souhaité
   * @param {number} since - Timestamp de début
   * @returns {Array} Tableau de toutes les bougies
   */
  async fetchCandlesMultiple(symbol, timeframe, totalLimit, since) {
    const allCandles = [];
    const batchSize = 1000;
    let currentSince = since;
    
    while (allCandles.length < totalLimit) {
      const remaining = totalLimit - allCandles.length;
      const limit = Math.min(remaining, batchSize);
      
      const batch = await this.exchange.fetchOHLCV(symbol, timeframe, currentSince, limit);
      
      if (batch.length === 0) {
        break; // Plus de données disponibles
      }
      
      allCandles.push(...batch);
      
      // Mettre à jour le timestamp pour la prochaine requête
      currentSince = batch[batch.length - 1][0] + 1;
      
      console.log(`  → ${allCandles.length}/${totalLimit} bougies récupérées...`);
      
      // Pause pour respecter le rate limit
      await this.sleep(this.exchange.rateLimit);
      
      // Si on a reçu moins que demandé, on a atteint la fin
      if (batch.length < limit) {
        break;
      }
    }
    
    console.log(`✓ ${allCandles.length} bougies récupérées au total`);
    return allCandles;
  }

  /**
   * Récupère les données pour plusieurs timeframes
   * @param {string} symbol - Paire de trading
   * @param {Array} timeframes - Liste des timeframes ['1h', '1m']
   * @param {number} limit - Nombre de bougies par timeframe
   * @returns {Object} Objet avec les données par timeframe
   */
  async fetchMultiTimeframe(symbol, timeframes, limit = 1000) {
    const data = {};
    
    for (const tf of timeframes) {
      data[tf] = await this.fetchCandles(symbol, tf, limit);
      // Pause pour respecter les limites de rate
      await this.sleep(this.exchange.rateLimit);
    }
    
    return data;
  }

  /**
   * Convertit les données OHLCV en format objet plus lisible
   * @param {Array} ohlcv - Données brutes OHLCV
   * @returns {Array} Tableau d'objets avec propriétés nommées
   */
  formatCandles(ohlcv) {
    return ohlcv.map(candle => ({
      timestamp: candle[0],
      date: new Date(candle[0]),
      open: candle[1],
      high: candle[2],
      low: candle[3],
      close: candle[4],
      volume: candle[5]
    }));
  }

  /**
   * Pause pour respecter les limites de rate
   * @param {number} ms - Millisecondes
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Vide le cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Nettoie les fichiers de cache expirés
   */
  cleanCache() {
    this.cache.cleanExpired();
  }

  /**
   * Obtient les statistiques du cache
   * @returns {Object} Statistiques
   */
  getCacheStats() {
    return this.cache.getStats();
  }

  /**
   * Affiche les statistiques du cache
   */
  printCacheStats() {
    this.cache.printStats();
  }
}

module.exports = DataFetcher;
