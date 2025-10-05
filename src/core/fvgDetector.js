/**
 * Détecteur de Fair Value Gap (FVG)
 * 
 * Un FVG se forme quand il y a un gap entre 3 bougies consécutives :
 * - FVG Bullish : high[i-2] < low[i] (gap entre bougie i-2 et i)
 * - FVG Bearish : low[i-2] > high[i] (gap entre bougie i-2 et i)
 */
class FVGDetector {
  
  /**
   * Vérifie si un FVG a été rempli par le prix
   * @param {Object} fvg - Le FVG à vérifier
   * @param {Array} candles - Tableau de bougies
   * @returns {boolean} True si le FVG est rempli
   */
  static isFVGFilled(fvg, candles) {
    // On commence à partir du FVG
    const startIndex = fvg.index;
    
    // On vérifie chaque bougie après le FVG
    for (let i = startIndex + 1; i < candles.length; i++) {
      const candle = candles[i];
      
      // Pour un FVG bullish, on vérifie si le prix est redescendu dans la zone
      if (fvg.type === 'bullish' && candle.low <= fvg.bottom) {
        return true;
      }
      
      // Pour un FVG bearish, on vérifie si le prix est remonté dans la zone
      if (fvg.type === 'bearish' && candle.high >= fvg.top) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Détecte tous les FVG dans un ensemble de bougies
   * @param {Array} candles - Tableau de bougies formatées
   * @returns {Array} Liste des FVG détectés
   */
  static detectFVGs(candles) {
    const fvgs = [];
    
    // On a besoin d'au moins 3 bougies
    if (candles.length < 3) {
      return fvgs;
    }

    for (let i = 2; i < candles.length; i++) {
      const candle0 = candles[i - 2]; // Bougie la plus ancienne
      const candle1 = candles[i - 1]; // Bougie du milieu
      const candle2 = candles[i];     // Bougie actuelle

      // FVG Bullish : gap entre le high de i-2 et le low de i
      if (candle0.high < candle2.low) {
        fvgs.push({
          type: 'bullish',
          index: i,
          timestamp: candle2.timestamp,
          date: candle2.date,
          top: candle2.low,
          bottom: candle0.high,
          middleCandle: candle1,
          filled: false,
          fillTimestamp: null
        });
      }
      
      // FVG Bearish : gap entre le low de i-2 et le high de i
      if (candle0.low > candle2.high) {
        fvgs.push({
          type: 'bearish',
          index: i,
          timestamp: candle2.timestamp,
          date: candle2.date,
          top: candle0.low,
          bottom: candle2.high,
          middleCandle: candle1,
          filled: false,
          fillTimestamp: null
        });
      }
    }

    return fvgs;
  }

  /**
   * Récupère le dernier FVG non rempli
   * @param {Array} fvgs - Liste des FVG
   * @returns {Object|null} Dernier FVG ou null
   */
  static getLastUnfilledFVG(fvgs) {
    const unfilled = fvgs.filter(fvg => !fvg.filled);
    return unfilled.length > 0 ? unfilled[unfilled.length - 1] : null;
  }

  /**
   * Vérifie si le prix actuel est dans un FVG
   * @param {Object} fvg - Le FVG à vérifier
   * @param {number} price - Prix actuel
   * @returns {boolean} True si le prix est dans le FVG
   */
  static isPriceInFVG(fvg, price) {
    return price >= fvg.bottom && price <= fvg.top;
  }

  /**
   * Vérifie si une bougie touche/remplit un FVG
   * @param {Object} fvg - Le FVG à vérifier
   * @param {Object} candle - La bougie à tester
   * @returns {boolean} True si la bougie touche le FVG
   */
  static isCandleInFVG(fvg, candle) {
    // La bougie touche le FVG si son range (low-high) intersecte le FVG
    return !(candle.high < fvg.bottom || candle.low > fvg.top);
  }

  /**
   * Met à jour le statut des FVG (remplis ou non)
   * @param {Array} fvgs - Liste des FVG
   * @param {Array} candles - Bougies suivantes
   * @returns {Array} FVG mis à jour
   */
  static updateFVGStatus(fvgs, candles) {
    fvgs.forEach(fvg => {
      if (fvg.filled) return;

      // Cherche les bougies après la création du FVG
      const candlesAfter = candles.filter(c => c.timestamp > fvg.timestamp);
      
      for (const candle of candlesAfter) {
        if (this.isCandleInFVG(fvg, candle)) {
          fvg.filled = true;
          fvg.fillTimestamp = candle.timestamp;
          break;
        }
      }
    });

    return fvgs;
  }

  /**
   * Filtre les FVG par type
   * @param {Array} fvgs - Liste des FVG
   * @param {string} type - 'bullish' ou 'bearish'
   * @returns {Array} FVG filtrés
   */
  static filterByType(fvgs, type) {
    return fvgs.filter(fvg => fvg.type === type);
  }

  /**
   * Affiche les informations d'un FVG
   * @param {Object} fvg - Le FVG à afficher
   */
  static logFVG(fvg) {
    const emoji = fvg.type === 'bullish' ? '🟢' : '🔴';
    console.log(`${emoji} FVG ${fvg.type.toUpperCase()}`);
    console.log(`   Date: ${fvg.date}`);
    console.log(`   Zone: ${fvg.bottom.toFixed(2)} - ${fvg.top.toFixed(2)}`);
    console.log(`   Rempli: ${fvg.filled ? 'Oui' : 'Non'}`);
  }
}

module.exports = FVGDetector;
