const FVGDetector = require('./fvgDetector');
const StructureDetector = require('./structureDetector');

/**
 * Stratégie de trading basée sur les FVG multi-timeframe + changement de structure
 * 
 * Logique :
 * 1. Détecter le dernier FVG sur 1H
 * 2. Attendre que le prix entre dans ce FVG
 * 3. Basculer sur 1M et chercher un FVG 1M confirmé (3ème bougie clôturée)
 * 4. Attendre un changement de structure (CHoCH) aligné avec le FVG 1H
 * 5. Prendre position après confirmation
 */
class FVGStrategy {
  constructor(config = {}) {
    this.config = {
      higherTimeframe: '1h',
      lowerTimeframe: '1m',
      riskRewardRatio: 2,
      stopLossPercent: 0.5, // 0.5% de stop loss
      commission: 0.001, // 0.1% de frais par trade (maker/taker)
      ...config
    };

    this.currentPosition = null;
    this.trades = [];
    this.activeFVGs = []; // Liste des FVGs H1 actifs
    this.totalCommissions = 0; // Total des commissions payées
  }

  /**
   * Analyse les données 1H pour trouver tous les FVGs non remplis
   * @param {Array} candles1h - Bougies 1H
   * @returns {Array} Liste des FVGs H1 actifs
   */
  analyzeHigherTimeframe(candles1h) {
    const fvgs = FVGDetector.detectFVGs(candles1h);
    const unfilledFVGs = fvgs.filter(fvg => !FVGDetector.isFVGFilled(fvg, candles1h));
    
    // Mettre à jour la liste des FVGs actifs
    this.activeFVGs = unfilledFVGs;
    
    if (unfilledFVGs.length > 0) {
      console.log('\n📊 FVGs 1H actifs détectés:');
      unfilledFVGs.forEach(fvg => FVGDetector.logFVG(fvg));
    }
    
    return unfilledFVGs;
  }

  /**
   * Vérifie si le prix est entré dans l'un des FVGs 1H actifs
   * @param {Object} currentCandle - Bougie actuelle
   * @returns {Object|null} Le FVG dans lequel le prix est entré, ou null
   */
  isPriceInH1FVG(currentCandle) {
    if (this.activeFVGs.length === 0) return null;
    return this.activeFVGs.find(fvg => FVGDetector.isCandleInFVG(fvg, currentCandle));
  }

  /**
   * Cherche un setup sur le timeframe inférieur (1M)
   * Logique corrigée :
   * 1. FVG 1H bullish → Chercher CHoCH bullish sur 1M
   * 2. Après CHoCH → Chercher FVG 1M bullish
   * 3. Placer ordre limit dans le FVG 1M avec RR 1:2
   * 
   * @param {Array} candles1m - Bougies 1M récentes
   * @param {Object} currentPrice - Prix actuel
   * @returns {Object|null} Signal de trading
   */
  findLowerTimeframeSetup(candles1m, currentPrice) {
    if (!this.h1FVG) return null;

    // 1. D'abord chercher un changement de structure aligné avec le FVG 1H
    const expectedStructure = this.h1FVG.type; // 'bullish' ou 'bearish'
    const choch = StructureDetector.detectCHoCH(candles1m, expectedStructure);

    if (!choch) {
      return null; // Pas de changement de structure détecté
    }

    // 2. Vérifier que le CHoCH correspond au type attendu
    const chochAligned = (this.h1FVG.type === 'bullish' && choch.type === 'BULLISH_CHOCH') ||
                         (this.h1FVG.type === 'bearish' && choch.type === 'BEARISH_CHOCH');

    if (!chochAligned) return null;

    // 3. Après le CHoCH, chercher un FVG 1M aligné
    const fvgs1m = FVGDetector.detectFVGs(candles1m);
    const lastFVG1m = FVGDetector.getLastUnfilledFVG(fvgs1m);

    if (!lastFVG1m) return null;

    // 4. Vérifier que le FVG 1M est confirmé (3ème bougie clôturée)
    const isFVGConfirmed = StructureDetector.isFVGConfirmed(lastFVG1m, candles1m);
    if (!isFVGConfirmed) {
      return null; // Attendre la confirmation
    }

    // 5. Vérifier l'alignement des FVG
    const fvgAligned = (this.h1FVG.type === 'bullish' && lastFVG1m.type === 'bullish') ||
                       (this.h1FVG.type === 'bearish' && lastFVG1m.type === 'bearish');
    
    if (!fvgAligned) return null;

    // 6. Setup LONG : Ordre limit dans le FVG 1M avec RR 1:2
    if (this.h1FVG.type === 'bullish' && lastFVG1m.type === 'bullish') {
      console.log('\n✅ Setup LONG détecté');
      console.log('   ├─ FVG 1H: Bullish ✓');
      console.log('   ├─ CHoCH 1M: Bullish ✓');
      console.log('   └─ FVG 1M: Bullish ✓ (confirmé)');
      StructureDetector.logCHoCH(choch);
      FVGDetector.logFVG(lastFVG1m);
      
      // Ordre limit au milieu du FVG 1M
      const entryPrice = (lastFVG1m.top + lastFVG1m.bottom) / 2;
      const stopLoss = lastFVG1m.bottom * (1 - this.config.stopLossPercent / 100);
      const risk = entryPrice - stopLoss;
      const takeProfit = entryPrice + (risk * this.config.riskRewardRatio);
      
      console.log(`   📍 Ordre Limit: ${entryPrice.toFixed(2)}`);
      console.log(`   🛑 Stop Loss: ${stopLoss.toFixed(2)} (Risk: ${risk.toFixed(2)})`);
      console.log(`   🎯 Take Profit: ${takeProfit.toFixed(2)} (Reward: ${(risk * this.config.riskRewardRatio).toFixed(2)})`);
      
      return {
        type: 'LONG',
        entry: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        fvg1h: this.h1FVG,
        fvg1m: lastFVG1m,
        choch: choch,
        timestamp: candles1m[candles1m.length - 1].timestamp,
        isLimitOrder: true
      };
    }

    // 7. Setup SHORT : Ordre limit dans le FVG 1M avec RR 1:2
    if (this.h1FVG.type === 'bearish' && lastFVG1m.type === 'bearish') {
      console.log('\n✅ Setup SHORT détecté');
      console.log('   ├─ FVG 1H: Bearish ✓');
      console.log('   ├─ CHoCH 1M: Bearish ✓');
      console.log('   └─ FVG 1M: Bearish ✓ (confirmé)');
      StructureDetector.logCHoCH(choch);
      FVGDetector.logFVG(lastFVG1m);
      
      // Ordre limit au milieu du FVG 1M
      const entryPrice = (lastFVG1m.top + lastFVG1m.bottom) / 2;
      const stopLoss = lastFVG1m.top * (1 + this.config.stopLossPercent / 100);
      const risk = stopLoss - entryPrice;
      const takeProfit = entryPrice - (risk * this.config.riskRewardRatio);
      
      console.log(`   📍 Ordre Limit: ${entryPrice.toFixed(2)}`);
      console.log(`   🛑 Stop Loss: ${stopLoss.toFixed(2)} (Risk: ${risk.toFixed(2)})`);
      console.log(`   🎯 Take Profit: ${takeProfit.toFixed(2)} (Reward: ${(risk * this.config.riskRewardRatio).toFixed(2)})`);
      
      return {
        type: 'SHORT',
        entry: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        fvg1h: this.h1FVG,
        fvg1m: lastFVG1m,
        choch: choch,
        timestamp: candles1m[candles1m.length - 1].timestamp,
        isLimitOrder: true
      };
    }

    return null;
  }

  /**
   * Exécute un trade
   * @param {Object} signal - Signal de trading
   * @param {Object} candle - Bougie actuelle
   */
  executeTrade(signal, candle) {
    if (this.currentPosition) {
      console.log('⚠️  Position déjà ouverte, trade ignoré');
      return;
    }

    this.currentPosition = {
      ...signal,
      entryTime: candle.date,
      entryPrice: candle.close,
      status: 'open'
    };

    console.log(`\n🔔 ${signal.type} ouvert à ${candle.close.toFixed(2)}`);
    console.log(`   SL: ${signal.stopLoss.toFixed(2)}`);
    console.log(`   TP: ${signal.takeProfit.toFixed(2)}`);
  }

  /**
   * Vérifie et met à jour la position actuelle
   * @param {Object} candle - Bougie actuelle
   * @returns {Object|null} Trade fermé ou null
   */
  updatePosition(candle) {
    if (!this.currentPosition) return null;

    const pos = this.currentPosition;
    let closedTrade = null;

    // Vérifier Stop Loss
    if (pos.type === 'LONG' && candle.low <= pos.stopLoss) {
      closedTrade = this.closePosition(candle, pos.stopLoss, 'STOP_LOSS');
    } else if (pos.type === 'SHORT' && candle.high >= pos.stopLoss) {
      closedTrade = this.closePosition(candle, pos.stopLoss, 'STOP_LOSS');
    }

    // Vérifier Take Profit
    if (pos.type === 'LONG' && candle.high >= pos.takeProfit) {
      closedTrade = this.closePosition(candle, pos.takeProfit, 'TAKE_PROFIT');
    } else if (pos.type === 'SHORT' && candle.low <= pos.takeProfit) {
      closedTrade = this.closePosition(candle, pos.takeProfit, 'TAKE_PROFIT');
    }

    return closedTrade;
  }

  /**
   * Ferme la position actuelle
   * @param {Object} candle - Bougie de sortie
   * @param {number} exitPrice - Prix de sortie
   * @param {string} reason - Raison de la sortie
   * @returns {Object} Trade fermé
   */
  closePosition(candle, exitPrice, reason) {
    const pos = this.currentPosition;
    
    // Calculer le P&L brut
    const grossPnl = pos.type === 'LONG' 
      ? exitPrice - pos.entryPrice 
      : pos.entryPrice - exitPrice;
    
    // Calculer les commissions (entrée + sortie)
    const entryCommission = pos.entryPrice * this.config.commission;
    const exitCommission = exitPrice * this.config.commission;
    const totalCommission = entryCommission + exitCommission;
    
    // P&L net après commissions
    const pnl = grossPnl - totalCommission;
    const pnlPercent = (pnl / pos.entryPrice) * 100;
    
    // Enregistrer les commissions
    this.totalCommissions += totalCommission;

    const trade = {
      ...pos,
      exitTime: candle.date,
      exitPrice: exitPrice,
      exitReason: reason,
      grossPnl: grossPnl,
      commission: totalCommission,
      pnl: pnl,
      pnlPercent: pnlPercent,
      status: 'closed'
    };

    this.trades.push(trade);
    this.currentPosition = null;

    const emoji = pnl > 0 ? '✅' : '❌';
    console.log(`\n${emoji} ${pos.type} fermé à ${exitPrice.toFixed(2)} (${reason})`);
    console.log(`   P&L brut: ${grossPnl.toFixed(2)}`);
    console.log(`   Commission: -${totalCommission.toFixed(2)} (${(this.config.commission * 200 * 100).toFixed(2)}%)`);
    console.log(`   P&L net: ${pnl.toFixed(2)} (${pnlPercent.toFixed(2)}%)`);

    return trade;
  }

  /**
   * Obtient les statistiques de trading
   * @returns {Object} Statistiques
   */
  getStats() {
    if (this.trades.length === 0) {
      return {
        totalTrades: 0,
        winRate: 0,
        totalPnL: 0,
        avgPnL: 0,
        totalCommissions: 0,
        grossPnL: 0
      };
    }

    const wins = this.trades.filter(t => t.pnl > 0);
    const totalPnL = this.trades.reduce((sum, t) => sum + t.pnl, 0);
    const totalGrossPnL = this.trades.reduce((sum, t) => sum + t.grossPnl, 0);

    return {
      totalTrades: this.trades.length,
      wins: wins.length,
      losses: this.trades.length - wins.length,
      winRate: (wins.length / this.trades.length) * 100,
      totalPnL: totalPnL,
      avgPnL: totalPnL / this.trades.length,
      totalCommissions: this.totalCommissions,
      grossPnL: totalGrossPnL,
      trades: this.trades
    };
  }
}

module.exports = FVGStrategy;
