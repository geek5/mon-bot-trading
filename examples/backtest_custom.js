const Backtester = require('../src/core/backtester');
const Visualizer = require('../src/core/visualizer');

/**
 * Script pour exécuter un backtest avec des paramètres personnalisés
 * 
 * Usage:
 *   node examples/backtest_custom.js [period] [symbol]
 * 
 * Exemples:
 *   node examples/backtest_custom.js 1M BTC/USDT
 *   node examples/backtest_custom.js 7d ETH/USDT
 *   node examples/backtest_custom.js 3M SOL/USDT
 */
async function customBacktest() {
  // Récupérer les arguments de la ligne de commande
  const args = process.argv.slice(2);
  const period = args[0] || '7d';
  const symbol = args[1] || 'BTC/USDT';
  
  console.log('\n🚀 Backtest personnalisé');
  console.log('='.repeat(50));
  console.log(`Symbole: ${symbol}`);
  console.log(`Période: ${period}`);
  console.log('='.repeat(50) + '\n');
  
  try {
    const backtester = new Backtester({
      symbol: symbol,
      period: period,
      initialCapital: 10000,
      strategyConfig: {
        higherTimeframe: '1h',
        lowerTimeframe: '1m',
        riskRewardRatio: 2,
        stopLossPercent: 0.5,
        commission: 0.001
      }
    });
    
    const results = await backtester.run();
    
    // Générer le graphique avec un nom personnalisé
    const filename = `backtest_${symbol.replace('/', '_')}_${period}.html`;
    Visualizer.generateChart(results, filename);
    
    console.log(`\n✅ Backtest terminé !`);
    console.log(`📊 Graphique: ${filename}\n`);
    
  } catch (error) {
    console.error(error.stack);
    process.exit(1);
  }
}

// Exécuter
if (require.main === module) {
  customBacktest();
}

module.exports = customBacktest;
