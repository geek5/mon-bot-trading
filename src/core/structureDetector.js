/**
 * Détecteur de structure de marché (CHoCH - Change of Character)
 * 
 * Un changement de structure se produit quand :
 * - Structure Bullish : Le prix casse un plus haut précédent (Higher High)
 * - Structure Bearish : Le prix casse un plus bas précédent (Lower Low)
 */
class StructureDetector {
  
  /**
   * Identifie les swing highs et swing lows
   * @param {Array} candles - Tableau de bougies
   * @param {number} leftBars - Nombre de bougies à gauche
   * @param {number} rightBars - Nombre de bougies à droite
   * @returns {Object} {highs: [], lows: []}
   */
  static findSwingPoints(candles, leftBars = 5, rightBars = 5) {
    const swingHighs = [];
    const swingLows = [];

    for (let i = leftBars; i < candles.length - rightBars; i++) {
      const current = candles[i];
      
      // Vérifier si c'est un swing high
      let isSwingHigh = true;
      for (let j = i - leftBars; j <= i + rightBars; j++) {
        if (j !== i && candles[j].high >= current.high) {
          isSwingHigh = false;
          break;
        }
      }
      
      if (isSwingHigh) {
        swingHighs.push({
          index: i,
          price: current.high,
          timestamp: current.timestamp,
          date: current.date
        });
      }

      // Vérifier si c'est un swing low
      let isSwingLow = true;
      for (let j = i - leftBars; j <= i + rightBars; j++) {
        if (j !== i && candles[j].low <= current.low) {
          isSwingLow = false;
          break;
        }
      }
      
      if (isSwingLow) {
        swingLows.push({
          index: i,
          price: current.low,
          timestamp: current.timestamp,
          date: current.date
        });
      }
    }

    return { highs: swingHighs, lows: swingLows };
  }

  /**
   * Détecte un changement de structure bullish (CHoCH Bullish)
   * Le prix casse un swing high précédent
   * @param {Array} candles - Bougies récentes
   * @param {number} lookback - Nombre de bougies à analyser
   * @returns {Object|null} Changement de structure ou null
   */
  static detectBullishCHoCH(candles, lookback = 50) {
    if (candles.length < lookback) return null;

    const recentCandles = candles.slice(-lookback);
    const { highs } = this.findSwingPoints(recentCandles, 3, 3);

    if (highs.length < 2) return null;

    // Prendre les 2 derniers swing highs
    const previousHigh = highs[highs.length - 2];
    const lastHigh = highs[highs.length - 1];

    // Vérifier si le dernier high est plus élevé (Higher High)
    if (lastHigh.price > previousHigh.price) {
      // Vérifier que le prix a effectivement cassé ce niveau
      const candlesAfterPreviousHigh = recentCandles.slice(previousHigh.index + 1);
      const breakoutCandle = candlesAfterPreviousHigh.find(c => c.close > previousHigh.price);

      if (breakoutCandle) {
        return {
          type: 'BULLISH_CHOCH',
          previousHigh: previousHigh.price,
          newHigh: lastHigh.price,
          breakoutPrice: breakoutCandle.close,
          breakoutTime: breakoutCandle.date,
          confirmed: true
        };
      }
    }

    return null;
  }

  /**
   * Détecte un changement de structure bearish (CHoCH Bearish)
   * Le prix casse un swing low précédent
   * @param {Array} candles - Bougies récentes
   * @param {number} lookback - Nombre de bougies à analyser
   * @returns {Object|null} Changement de structure ou null
   */
  static detectBearishCHoCH(candles, lookback = 50) {
    if (candles.length < lookback) return null;

    const recentCandles = candles.slice(-lookback);
    const { lows } = this.findSwingPoints(recentCandles, 3, 3);

    if (lows.length < 2) return null;

    // Prendre les 2 derniers swing lows
    const previousLow = lows[lows.length - 2];
    const lastLow = lows[lows.length - 1];

    // Vérifier si le dernier low est plus bas (Lower Low)
    if (lastLow.price < previousLow.price) {
      // Vérifier que le prix a effectivement cassé ce niveau
      const candlesAfterPreviousLow = recentCandles.slice(previousLow.index + 1);
      const breakoutCandle = candlesAfterPreviousLow.find(c => c.close < previousLow.price);

      if (breakoutCandle) {
        return {
          type: 'BEARISH_CHOCH',
          previousLow: previousLow.price,
          newLow: lastLow.price,
          breakoutPrice: breakoutCandle.close,
          breakoutTime: breakoutCandle.date,
          confirmed: true
        };
      }
    }

    return null;
  }

  /**
   * Détecte un changement de structure (bullish ou bearish)
   * @param {Array} candles - Bougies
   * @param {string} expectedType - Type attendu ('bullish' ou 'bearish')
   * @returns {Object|null} Changement de structure ou null
   */
  static detectCHoCH(candles, expectedType = null) {
    const bullishCHoCH = this.detectBullishCHoCH(candles);
    const bearishCHoCH = this.detectBearishCHoCH(candles);

    // Si un type spécifique est attendu
    if (expectedType === 'bullish' && bullishCHoCH) {
      return bullishCHoCH;
    }
    if (expectedType === 'bearish' && bearishCHoCH) {
      return bearishCHoCH;
    }

    // Sinon retourner le plus récent
    if (bullishCHoCH && bearishCHoCH) {
      // Comparer les timestamps
      return bullishCHoCH.breakoutTime > bearishCHoCH.breakoutTime 
        ? bullishCHoCH 
        : bearishCHoCH;
    }

    return bullishCHoCH || bearishCHoCH;
  }

  /**
   * Vérifie si un FVG est confirmé (3ème bougie clôturée)
   * @param {Object} fvg - Le FVG à vérifier
   * @param {Array} candles - Toutes les bougies
   * @returns {boolean} True si le FVG est confirmé
   */
  static isFVGConfirmed(fvg, candles) {
    // Le FVG est confirmé si la 3ème bougie (index i) est clôturée
    // et qu'il y a au moins une bougie après
    const fvgCandleIndex = candles.findIndex(c => c.timestamp === fvg.timestamp);
    
    if (fvgCandleIndex === -1) return false;
    
    // Il faut au moins une bougie après la 3ème bougie du FVG
    return fvgCandleIndex < candles.length - 1;
  }

  /**
   * Affiche les informations d'un changement de structure
   * @param {Object} choch - Changement de structure
   */
  static logCHoCH(choch) {
    if (!choch) return;

    const emoji = choch.type === 'BULLISH_CHOCH' ? '📈' : '📉';
    console.log(`${emoji} ${choch.type}`);
    
    if (choch.type === 'BULLISH_CHOCH') {
      console.log(`   Previous High: ${choch.previousHigh.toFixed(2)}`);
      console.log(`   New High: ${choch.newHigh.toFixed(2)}`);
    } else {
      console.log(`   Previous Low: ${choch.previousLow.toFixed(2)}`);
      console.log(`   New Low: ${choch.newLow.toFixed(2)}`);
    }
    
    console.log(`   Breakout: ${choch.breakoutPrice.toFixed(2)}`);
    console.log(`   Time: ${choch.breakoutTime}`);
  }
}

module.exports = StructureDetector;
