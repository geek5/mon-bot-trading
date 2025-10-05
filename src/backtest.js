const { Backtest } = require('@fugle/backtest');
const MaCrossover = require('./strategy');
const df = /* tes données OHLCV ici */;

const backtest = new Backtest({
  data: df,
  strategy: MaCrossover,
  initialCapital: 10000,
  commission: 0.001 // Frais
});

const results = await backtest.run();
console.log(results); // Métriques : profit, drawdown, trades...
// results.trades contiendra les entrées/sorties pour les rectangles