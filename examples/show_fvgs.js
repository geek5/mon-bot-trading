const DataFetcher = require('../src/core/dataFetcher');
const FVGDetector = require('../src/core/fvgDetector');

/**
 * Script pour afficher tous les FVG détectés sur une paire
 * 
 * Usage:
 *   node examples/show_fvgs.js [symbol] [timeframe] [limit]
 * 
 * Exemples:
 *   node examples/show_fvgs.js BTC/USDT 1h 200
 *   node examples/show_fvgs.js ETH/USDT 1m 500
 */

async function showFVGs() {
  const symbol = process.argv[2] || 'BTC/USDT';
  const timeframe = process.argv[3] || '1h';
  const limit = parseInt(process.argv[4]) || 200;

  console.log('\n🔍 Détection des FVG');
  console.log('='.repeat(50));
  console.log(`Symbole: ${symbol}`);
  console.log(`Timeframe: ${timeframe}`);
  console.log(`Bougies: ${limit}`);
  console.log('='.repeat(50) + '\n');

  try {
    // Récupérer les données
    const fetcher = new DataFetcher();
    const ohlcv = await fetcher.fetchCandles(symbol, timeframe, limit);
    const candles = fetcher.formatCandles(ohlcv);

    // Détecter les FVG
    const fvgs = FVGDetector.detectFVGs(candles);

    console.log(`✅ ${fvgs.length} FVG détectés\n`);

    if (fvgs.length === 0) {
      console.log('Aucun FVG trouvé sur cette période.\n');
      return;
    }

    // Statistiques
    const bullish = fvgs.filter(f => f.type === 'bullish');
    const bearish = fvgs.filter(f => f.type === 'bearish');
    const filled = fvgs.filter(f => f.filled);

    console.log('📊 Statistiques:');
    console.log(`   Bullish: ${bullish.length} (${(bullish.length/fvgs.length*100).toFixed(1)}%)`);
    console.log(`   Bearish: ${bearish.length} (${(bearish.length/fvgs.length*100).toFixed(1)}%)`);
    console.log(`   Remplis: ${filled.length} (${(filled.length/fvgs.length*100).toFixed(1)}%)`);
    console.log('');

    // Afficher les 5 derniers FVG
    console.log('📋 Les 5 derniers FVG détectés:\n');
    const lastFive = fvgs.slice(-5);
    
    lastFive.forEach((fvg, idx) => {
      console.log(`${idx + 1}. ${fvg.type.toUpperCase()}`);
      console.log(`   Date: ${fvg.date}`);
      console.log(`   Zone: ${fvg.bottom.toFixed(2)} - ${fvg.top.toFixed(2)}`);
      console.log(`   Taille: ${(fvg.top - fvg.bottom).toFixed(2)} (${((fvg.top - fvg.bottom) / fvg.bottom * 100).toFixed(3)}%)`);
      console.log(`   Rempli: ${fvg.filled ? 'Oui' : 'Non'}`);
      console.log('');
    });

    // Dernier FVG non rempli
    const lastUnfilled = FVGDetector.getLastUnfilledFVG(fvgs);
    if (lastUnfilled) {
      console.log('🎯 Dernier FVG non rempli:');
      FVGDetector.logFVG(lastUnfilled);
    }

  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  showFVGs();
}

module.exports = showFVGs;
