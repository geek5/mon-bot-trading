const { Strategy } = require('@fugle/backtest');
const ti = require('technicalindicators');

class MaCrossover extends Strategy {
  init() {
    this.params = { short: 10, long: 30 }; // Optimisables
  }

  next(context) {
    const df = context.data;
    const closes = df['close'].values;

    const smaShort = ti.SMA.calculate({ period: this.params.short, values: closes });
    const smaLong = ti.SMA.calculate({ period: this.params.long, values: closes });

    const i = df.shape[0] - 1; // Index courant
    if (i >= this.params.long && smaShort[i] > smaLong[i] && smaShort[i-1] <= smaLong[i-1]) {
      this.buy({ size: 1 }); // Achat long
    } else if (i >= this.params.long && smaShort[i] < smaLong[i] && smaShort[i-1] >= smaLong[i-1]) {
      this.sell(); // Vente
    }
  }
}

module.exports = MaCrossover;