const Backtester = require('../src/core/backtester');
const Visualizer = require('../src/core/visualizer');

/**
 * Script principal pour exécuter le backtest
 */
async function main() {
  try {
    // Configuration du backtest
    const config = {
      symbol: 'BTC/USDT',
      period: '7d', // Période: '1d', '7d', '14d', '1M', '3M', '6M', '1y'
      initialCapital: 10000,
      strategyConfig: {
        higherTimeframe: '1h',
        lowerTimeframe: '1m',
        riskRewardRatio: 3,
        stopLossPercent: 0.5,
        commission: 0.001 // 0.1% de frais par trade (Binance maker/taker)
      }
    };

    // Créer et exécuter le backtester
    const backtester = new Backtester(config);
    const results = await backtester.run();

    // Générer la visualisation
    Visualizer.generateChart(results, 'backtest_results.html');

    console.log('✅ Backtest terminé avec succès !');
    console.log('📊 Ouvrez backtest_results.html dans votre navigateur pour voir les graphiques\n');

  } catch (error) {
    console.error('❌ Erreur lors du backtest:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Exécuter le script
if (require.main === module) {
  main();
}

module.exports = main;
