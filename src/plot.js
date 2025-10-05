const Plotly = require('plotly')('ton-api-key', 'ton-api-secret'); // Ou utilise plotly-node pour local
// Alternative locale : npm install plotly.js-dist-min et ouvre dans browser

const traces = [{
  x: df['timestamp'].values,
  open: df['open'].values,
  high: df['high'].values,
  low: df['low'].values,
  close: df['close'].values,
  type: 'candlestick',
  increasing: {line: {color: 'green'}},
  decreasing: {line: {color: 'red'}}
}];

// Ajoute rectangles pour trades (ex. : un par trade)
results.trades.forEach(trade => {
  traces.push({
    type: 'rect',
    x0: trade.entry_time,
    y0: Math.min(trade.entry_price, trade.exit_price) * 0.98, // Marge
    x1: trade.exit_time,
    y1: Math.max(trade.entry_price, trade.exit_price) * 1.02,
    fillcolor: trade.profit > 0 ? 'rgba(0,255,0,0.2)' : 'rgba(255,0,0,0.2)',
    line: {color: 'transparent'}
  });
});

// Ajoute SMA
traces.push({
  x: df['timestamp'].values,
  y: ti.SMA.calculate({period: 10, values: df['close'].values}),
  type: 'scatter', mode: 'lines', name: 'SMA 10'
});

const layout = {
  title: 'Backtest : Chandeliers avec Trades (Rectangles)',
  xaxis: {title: 'Temps'},
  yaxis: {title: 'Prix'}
};

const config = {responsive: true};
// Pour local : const fig = {data: traces, layout}; require('fs').writeFileSync('chart.html', Plotly.toHTML(fig));
// Ou envoi à Plotly cloud : Plotly.plot([fig], layout, config);