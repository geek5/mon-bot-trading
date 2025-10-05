const ccxt = require('ccxt'); // npm install ccxt
const exchange = new ccxt.binance();
const ohlcv = await exchange.fetchOHLCV('BTC/USDT', '1h', undefined, 1000);
const df = new dfd.DataFrame(ohlcv, { columns: ['timestamp', 'open', 'high', 'low', 'close', 'volume'] });
df['timestamp'] = df['timestamp'].map(d => new Date(d)); // Pour Plotly