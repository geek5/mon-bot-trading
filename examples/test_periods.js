const Backtester = require('../src/core/backtester');
const Visualizer = require('../src/core/visualizer');

/**
 * Script pour tester différentes périodes de backtest
 */
async function testPeriods() {
  // Périodes à tester
  const periods = ['1d', '7d', '14d', '1M'];
  
  console.log('🔬 Test de différentes périodes de backtest\n');
  console.log('='.repeat(60));
  
  const results = [];
  
  for (const period of periods) {
    console.log(`\n📅 Test avec période: ${period}`);
    console.log('-'.repeat(60));
    
    try {
      const backtester = new Backtester({
        symbol: 'BTC/USDT',
        period: period,
        initialCapital: 10000,
        strategyConfig: {
          higherTimeframe: '1h',
          lowerTimeframe: '1m',
          riskRewardRatio: 2,
          stopLossPercent: 0.5
        }
      });
      
      const result = await backtester.run();
      
      // Sauvegarder les résultats
      results.push({
        period: period,
        numberOfDays: result.numberOfDays,
        totalReturn: result.totalReturn,
        totalTrades: result.totalTrades,
        winRate: result.winRate,
        maxDrawdown: result.maxDrawdown
      });
      
      // Générer le graphique
      Visualizer.generateChart(result, `backtest_${period}.html`);
      
    } catch (error) {
      console.error(`❌ Erreur pour la période ${period}:`, error.message);
    }
  }
  
  // Afficher le comparatif
  console.log('\n\n' + '='.repeat(60));
  console.log('📊 COMPARATIF DES PÉRIODES');
  console.log('='.repeat(60));
  console.log('');
  console.log('Période | Jours | Return | Trades | Win Rate | Drawdown');
  console.log('-'.repeat(60));
  
  results.forEach(r => {
    console.log(
      `${r.period.padEnd(7)} | ` +
      `${r.numberOfDays.toFixed(1).padStart(5)} | ` +
      `${r.totalReturn.toFixed(2).padStart(6)}% | ` +
      `${String(r.totalTrades).padStart(6)} | ` +
      `${r.winRate.toFixed(1).padStart(8)}% | ` +
      `${r.maxDrawdown.toFixed(2).padStart(8)}%`
    );
  });
  
  console.log('='.repeat(60));
  
  // Trouver la meilleure période
  const best = results.reduce((prev, curr) => 
    curr.totalReturn > prev.totalReturn ? curr : prev
  );
  
  console.log(`\n🏆 Meilleure période: ${best.period} avec ${best.totalReturn.toFixed(2)}% de rendement\n`);
}

// Exécuter le test
if (require.main === module) {
  testPeriods().catch(error => {
    console.error('❌ Erreur:', error);
    process.exit(1);
  });
}

module.exports = testPeriods;
