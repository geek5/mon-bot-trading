const DataFetcher = require('./dataFetcher');
const FVGStrategy = require('./fvgStrategy');

/**
 * Moteur de backtest pour la stratégie FVG
 */
class Backtester {
  constructor(config = {}) {
    this.config = {
      symbol: 'BTC/USDT',
      period: '7d', // Période du backtest: '1d', '7d', '1M', '3M', '6M', '1y'
      startDate: null,
      endDate: null,
      initialCapital: 10000,
      ...config
    };

    this.dataFetcher = new DataFetcher();
    this.strategy = new FVGStrategy(config.strategyConfig);
    this.capital = this.config.initialCapital;
    this.equity = [this.config.initialCapital];
    this.equityDates = [];
  }

  /**
   * Convertit une période en nombre de bougies
   * @param {string} period - Période (ex: '1d', '7d', '1M', '3M')
   * @param {string} timeframe - Timeframe ('1h', '1m')
   * @returns {number} Nombre de bougies
   */
  periodToCandles(period, timeframe) {
    const periodMap = {
      '1d': 1,
      '7d': 7,
      '14d': 14,
      '1M': 30,
      '3M': 90,
      '6M': 180,
      '1y': 365
    };

    const days = periodMap[period] || 7;
    
    if (timeframe === '1h') {
      return days * 24; // 24 bougies par jour
    } else if (timeframe === '1m') {
      return days * 24 * 60; // 1440 bougies par jour
    } else if (timeframe === '5m') {
      return days * 24 * 12; // 288 bougies par jour
    } else if (timeframe === '15m') {
      return days * 24 * 4; // 96 bougies par jour
    } else if (timeframe === '4h') {
      return days * 6; // 6 bougies par jour
    } else if (timeframe === '1d') {
      return days; // 1 bougie par jour
    }
    
    return 500; // Défaut
  }

  /**
   * Exécute le backtest
   * @returns {Object} Résultats du backtest
   */
  async run() {
    console.log('\n🚀 Démarrage du backtest...');
    console.log(`Symbol: ${this.config.symbol}`);
    console.log(`Période: ${this.config.period}`);
    console.log(`Capital initial: ${this.config.initialCapital} USDT\n`);

    // Calculer le nombre de bougies selon la période
    const higherTF = this.config.strategyConfig?.higherTimeframe || '1h';
    const lowerTF = this.config.strategyConfig?.lowerTimeframe || '1m';
    const candles1hLimit = this.periodToCandles(this.config.period, higherTF);

    // 1. Récupérer les données 1H
    console.log(`📥 Récupération des données ${higherTF} (${candles1hLimit} bougies)...`);
    const candles1h = await this.dataFetcher.fetchCandles(
      this.config.symbol,
      higherTF,
      candles1hLimit
    );
    const formattedCandles1h = this.dataFetcher.formatCandles(candles1h);

    // 2. Analyser le timeframe supérieur pour trouver le FVG 1H
    console.log('\n🔍 Analyse du timeframe 1H...');
    const h1FVG = this.strategy.analyzeHigherTimeframe(formattedCandles1h);

    if (!h1FVG) {
      console.log('❌ Aucun FVG 1H trouvé, fin du backtest');
      return this.getResults(formattedCandles1h, []);
    }

    // 3. Récupérer les données 1M pour toute la période (pas seulement depuis le FVG)
    // On utilise le timestamp de la première bougie 1H comme point de départ
    const candles1mLimit = Math.min(this.periodToCandles(this.config.period, lowerTF), 10000);
    console.log(`\n📥 Récupération des données ${lowerTF} (${candles1mLimit} bougies)...`);
    
    // Utiliser le début de la période au lieu du timestamp du FVG
    const since = formattedCandles1h[0].timestamp;
    const candles1m = await this.dataFetcher.fetchCandles(
      this.config.symbol,
      lowerTF,
      candles1mLimit,
      since
    );
    const formattedCandles1m = this.dataFetcher.formatCandles(candles1m);

    // 4. Simuler le trading sur les données 1M
    console.log('\n📊 Simulation du trading...');
    this.simulateTrading(formattedCandles1h, formattedCandles1m);

    // 5. Retourner les résultats
    return this.getResults(formattedCandles1h, formattedCandles1m);
  }

  /**
   * Simule le trading sur les données
   * @param {Array} candles1h - Bougies 1H
   * @param {Array} candles1m - Bougies 1M
   */
  simulateTrading(candles1h, candles1m) {
    let inFVGZone = false;

    for (let i = 0; i < candles1m.length; i++) {
      const candle = candles1m[i];

      // Mettre à jour l'equity
      this.equityDates.push(candle.date);

      // Vérifier si on est dans la zone FVG 1H
      if (!inFVGZone && this.strategy.isPriceInH1FVG(candle)) {
        inFVGZone = true;
        console.log(`\n🎯 Prix entré dans le FVG 1H à ${candle.close.toFixed(2)}`);
      }

      // Si on est dans la zone FVG 1H et qu'on n'a pas de position
      if (inFVGZone && !this.strategy.currentPosition) {
        // Chercher un setup sur 1M (on prend les 100 dernières bougies)
        const recentCandles = candles1m.slice(Math.max(0, i - 100), i + 1);
        const signal = this.strategy.findLowerTimeframeSetup(recentCandles, candle.close);

        if (signal) {
          this.strategy.executeTrade(signal, candle);
        }
      }

      // Mettre à jour la position existante
      if (this.strategy.currentPosition) {
        const closedTrade = this.strategy.updatePosition(candle);
        
        if (closedTrade) {
          // Mettre à jour le capital
          this.capital += closedTrade.pnl;
          console.log(`💰 Capital actuel: ${this.capital.toFixed(2)} USDT`);
          
          // Réinitialiser pour chercher un nouveau setup
          inFVGZone = false;
        }
      }

      // Enregistrer l'equity
      this.equity.push(this.capital);
    }
  }

  /**
   * Calcule et retourne les résultats du backtest
   * @param {Array} candles1h - Bougies 1H
   * @param {Array} candles1m - Bougies 1M
   * @returns {Object} Résultats
   */
  getResults(candles1h, candles1m) {
    const stats = this.strategy.getStats();
    const finalCapital = this.capital;
    const totalReturn = ((finalCapital - this.config.initialCapital) / this.config.initialCapital) * 100;

    // Calculer le drawdown maximum
    let maxDrawdown = 0;
    let peak = this.equity[0];
    
    for (const value of this.equity) {
      if (value > peak) {
        peak = value;
      }
      const drawdown = ((peak - value) / peak) * 100;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    // Calculer le nombre de jours
    let numberOfDays = 0;
    if (this.equityDates.length > 0) {
      const startDate = this.equityDates[0];
      const endDate = this.equityDates[this.equityDates.length - 1];
      const diffMs = endDate - startDate;
      numberOfDays = diffMs / (1000 * 60 * 60 * 24);
    }

    // Détecter tous les FVG pour la visualisation
    const FVGDetector = require('./fvgDetector');
    const allFVGs1h = FVGDetector.detectFVGs(candles1h);
    const allFVGs1m = candles1m.length > 0 ? FVGDetector.detectFVGs(candles1m) : [];

    const results = {
      initialCapital: this.config.initialCapital,
      finalCapital: finalCapital,
      totalReturn: totalReturn,
      totalReturnUSDT: finalCapital - this.config.initialCapital,
      maxDrawdown: maxDrawdown,
      numberOfDays: numberOfDays,
      ...stats,
      equity: this.equity,
      equityDates: this.equityDates,
      candles1h: candles1h,
      candles1m: candles1m,
      activeFVGs: this.strategy.activeFVGs,
      allFVGs1h: allFVGs1h,
      allFVGs1m: allFVGs1m
    };

    this.printResults(results);
    return results;
  }

  /**
   * Affiche les résultats du backtest
   * @param {Object} results - Résultats
   */
  printResults(results) {
    console.log('\n' + '='.repeat(50));
    console.log('📈 RÉSULTATS DU BACKTEST');
    console.log('='.repeat(50));
    console.log(`Période:             ${results.numberOfDays.toFixed(2)} jours`);
    console.log(`Capital initial:     ${results.initialCapital.toFixed(2)} USDT`);
    console.log(`Capital final:       ${results.finalCapital.toFixed(2)} USDT`);
    console.log(`Rendement total:     ${results.totalReturn.toFixed(2)}%`);
    console.log(`P&L brut:            ${results.grossPnL ? results.grossPnL.toFixed(2) : '0.00'} USDT`);
    console.log(`Commissions:         -${results.totalCommissions ? results.totalCommissions.toFixed(2) : '0.00'} USDT`);
    console.log(`P&L net:             ${results.totalReturnUSDT.toFixed(2)} USDT`);
    console.log(`Drawdown max:        ${results.maxDrawdown.toFixed(2)}%`);
    console.log(`\nNombre de trades:    ${results.totalTrades}`);
    console.log(`Trades gagnants:     ${results.wins}`);
    console.log(`Trades perdants:     ${results.losses}`);
    console.log(`Win rate:            ${results.winRate.toFixed(2)}%`);
    console.log(`P&L moyen/trade:     ${results.avgPnL.toFixed(2)} USDT`);
    console.log('='.repeat(50) + '\n');
  }
}

module.exports = Backtester;
