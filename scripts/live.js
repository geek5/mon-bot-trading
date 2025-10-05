const LiveSimulator = require('../src/server/liveSimulator');

/**
 * Script de lancement de la simulation en temps réel
 */
async function main() {
  const simulator = new LiveSimulator({
    symbol: 'BTC/USDT',
    port: 3000,
    initialCapital: 10000,
    speed: 1,
    strategyConfig: {
      higherTimeframe: '1h',
      lowerTimeframe: '1m',
      riskRewardRatio: 2,
      stopLossPercent: 0.5,
      commission: 0.001
    }
  });

  await simulator.listen();
}

main().catch(error => {
  console.error('❌ Erreur:', error);
  process.exit(1);
});
