const fs = require('fs');
const FVGDetector = require('./fvgDetector');

/**
 * Générateur de visualisations HTML avec Plotly.js
 */
class Visualizer {
  
  /**
   * Génère un graphique HTML avec chandeliers et FVG
   * @param {Object} results - Résultats du backtest
   * @param {string} outputPath - Chemin du fichier HTML de sortie
   */
  static generateChart(results, outputPath = 'backtest_chart.html') {
    console.log('\n📊 Génération du graphique...');

    // Préparer les données pour Plotly
    const candles = results.candles1m.length > 0 ? results.candles1m : results.candles1h;
    const timeframe = results.candles1m.length > 0 ? '1M' : '1H';

    // Trace des chandeliers
    const candlestickTrace = this.createCandlestickTrace(candles);

    // Traces des FVG (tous les FVG détectés)
    const fvgTraces = this.createFVGTraces(candles, results.activeFVGs || [], results.allFVGs1h, results.allFVGs1m, timeframe);

    // Traces des trades
    const tradeTraces = this.createTradeTraces(results.trades);

    // Trace de l'equity
    const equityTrace = this.createEquityTrace(results.equity, results.equityDates);

    // Générer le HTML
    const html = this.generateHTML(
      [candlestickTrace, ...fvgTraces, ...tradeTraces],
      equityTrace,
      results,
      timeframe
    );

    // Écrire le fichier
    fs.writeFileSync(outputPath, html);
    console.log(`✅ Graphique généré: ${outputPath}`);
    console.log(`   Ouvrez ce fichier dans votre navigateur pour voir les résultats\n`);
  }

  /**
   * Crée la trace des chandeliers
   * @param {Array} candles - Bougies
   * @returns {Object} Trace Plotly
   */
  static createCandlestickTrace(candles) {
    return {
      x: candles.map(c => c.date.toISOString()),
      open: candles.map(c => c.open),
      high: candles.map(c => c.high),
      low: candles.map(c => c.low),
      close: candles.map(c => c.close),
      type: 'candlestick',
      name: 'Prix',
      increasing: { line: { color: '#26a69a' } },
      decreasing: { line: { color: '#ef5350' } },
      xaxis: 'x',
      yaxis: 'y'
    };
  }

  /**
   * Crée les traces pour les FVG
   * @param {Array} candles - Bougies affichées
   * @param {Object} h1FVG - FVG 1H principal
   * @param {Array} allFVGs1h - Tous les FVG 1H
   * @param {Array} allFVGs1m - Tous les FVG 1M
   * @param {string} timeframe - Timeframe affiché
   * @returns {Array} Traces Plotly
   */
  static createFVGTraces(candles, activeFVGs = [], allFVGs1h = [], allFVGs1m = [], timeframe = '1M') {
    const traces = [];
    
    // Choisir les FVG à afficher selon le timeframe
    const fvgsToDisplay = timeframe === '1H' ? allFVGs1h : allFVGs1m;

    // Ajouter tous les FVGs H1 actifs (en surbrillance)
    activeFVGs.forEach((fvg, index) => {
      // Tracer le haut du FVG
      traces.push({
        type: 'scatter',
        mode: 'lines',
        name: `FVG 1H #${index + 1} (Top)`,
        x: [candles[0].date.toISOString(), candles[candles.length - 1].date.toISOString()],
        y: [fvg.top, fvg.top],
        line: {
          color: fvg.type === 'bullish' ? 'rgba(0, 255, 0, 0.8)' : 'rgba(255, 0, 0, 0.8)',
          width: 2,
          dash: 'dash'
        },
        showlegend: true,
        xaxis: 'x',
        yaxis: 'y'
      });

      traces.push({
        type: 'scatter',
        mode: 'lines',
        name: `FVG 1H #${index + 1} (Bottom)`,
        x: [candles[0].date.toISOString(), candles[candles.length - 1].date.toISOString()],
        y: [fvg.bottom, fvg.bottom],
        line: {
          color: fvg.type === 'bullish' ? 'rgba(0, 255, 0, 0.8)' : 'rgba(255, 0, 0, 0.8)',
          width: 2,
          dash: 'dash'
        },
        fill: 'tonexty',
        fillcolor: fvg.type === 'bullish' ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)',
        showlegend: false,
        xaxis: 'x',
        yaxis: 'y'
      });
    });

    // Ajouter tous les FVG détectés (limité aux 20 derniers pour la lisibilité)
    const recentFVGs = fvgsToDisplay.slice(-20);
    recentFVGs.forEach((fvg, idx) => {
      // Couleurs plus douces et moins piquantes
      const color = fvg.type === 'bullish' ? 'rgba(76, 175, 80, 0.15)' : 'rgba(239, 83, 80, 0.15)';
      const borderColor = fvg.type === 'bullish' ? 'rgba(76, 175, 80, 0.5)' : 'rgba(239, 83, 80, 0.5)';
      
      // Décalage d'une bougie
      const candleDuration = timeframe === '1h' ? 3600000 : 60000; // 1h ou 1m en ms
      const fvgStartTime = fvg.timestamp + candleDuration; // Décalage d'une bougie
      
      // Déterminer la durée max selon le timeframe (5 bougies après le décalage)
      const maxDuration = 5 * candleDuration;
      const maxEndTime = fvgStartTime + maxDuration;
      
      // Déterminer la fin du rectangle (max 5 bougies)
      let endTime;
      if (fvg.filled && fvg.fillTimestamp) {
        endTime = Math.min(fvg.fillTimestamp, maxEndTime);
      } else {
        const lastCandleTime = candles[candles.length - 1].timestamp;
        endTime = Math.min(maxEndTime, lastCandleTime);
      }
      
      traces.push({
        type: 'rect',
        x0: new Date(fvgStartTime).toISOString(),
        x1: new Date(endTime).toISOString(),
        y0: fvg.bottom,
        y1: fvg.top,
        fillcolor: color,
        line: { 
          width: 1,
          color: borderColor
        },
        name: `FVG ${timeframe} ${fvg.type}`,
        showlegend: idx === 0,
        xaxis: 'x',
        yaxis: 'y',
        layer: 'below'
      });
    });

    return traces;
  }

  /**
   * Crée les traces pour les trades
   * @param {Array} trades - Liste des trades
   * @returns {Array} Traces Plotly
   */
  static createTradeTraces(trades) {
    if (!trades || trades.length === 0) return [];

    const traces = [];

    // Points d'entrée
    traces.push({
      type: 'scatter',
      mode: 'markers',
      name: 'Entrées',
      x: trades.map(t => t.entryTime.toISOString()),
      y: trades.map(t => t.entryPrice),
      marker: {
        color: trades.map(t => t.type === 'LONG' ? 'green' : 'red'),
        size: 10,
        symbol: trades.map(t => t.type === 'LONG' ? 'triangle-up' : 'triangle-down')
      },
      text: trades.map(t => `${t.type} Entry: ${t.entryPrice.toFixed(2)}`),
      xaxis: 'x',
      yaxis: 'y'
    });

    // Points de sortie
    traces.push({
      type: 'scatter',
      mode: 'markers',
      name: 'Sorties',
      x: trades.map(t => t.exitTime.toISOString()),
      y: trades.map(t => t.exitPrice),
      marker: {
        color: trades.map(t => t.pnl > 0 ? 'lightgreen' : 'lightcoral'),
        size: 10,
        symbol: 'x'
      },
      text: trades.map(t => `Exit: ${t.exitPrice.toFixed(2)} (${t.pnlPercent.toFixed(2)}%)`),
      xaxis: 'x',
      yaxis: 'y'
    });

    // Lignes reliant entrée et sortie
    trades.forEach((trade, idx) => {
      traces.push({
        type: 'scatter',
        mode: 'lines',
        x: [trade.entryTime.toISOString(), trade.exitTime.toISOString()],
        y: [trade.entryPrice, trade.exitPrice],
        line: {
          color: trade.pnl > 0 ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)',
          width: 2
        },
        showlegend: false,
        xaxis: 'x',
        yaxis: 'y'
      });
    });

    return traces;
  }

  /**
   * Crée la trace de l'equity
   * @param {Array} equity - Valeurs de l'equity
   * @param {Array} dates - Dates correspondantes
   * @returns {Object} Trace Plotly
   */
  static createEquityTrace(equity, dates) {
    if (!dates || dates.length === 0) {
      return null;
    }

    return {
      type: 'scatter',
      mode: 'lines',
      name: 'Equity',
      x: dates.map(d => d.toISOString()),
      y: equity.slice(1), // Skip initial capital
      line: { color: '#2196F3', width: 2 },
      xaxis: 'x2',
      yaxis: 'y2'
    };
  }

  /**
   * Génère le HTML complet
   * @param {Array} priceTraces - Traces du graphique de prix
   * @param {Object} equityTrace - Trace de l'equity
   * @param {Object} results - Résultats du backtest
   * @param {string} timeframe - Timeframe affiché
   * @returns {string} HTML
   */
  static generateHTML(priceTraces, equityTrace, results, timeframe) {
    const traces = equityTrace ? [...priceTraces, equityTrace] : priceTraces;

    return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Backtest FVG Strategy</title>
    <script src="https://cdn.plot.ly/plotly-2.26.0.min.js"></script>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
            margin-bottom: 10px;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .stat-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #2196F3;
        }
        .stat-card.positive {
            border-left-color: #4caf50;
        }
        .stat-card.negative {
            border-left-color: #f44336;
        }
        .stat-label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #333;
        }
        .chart {
            margin: 20px 0;
        }
        .legend {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .legend h3 {
            margin-top: 0;
            color: #333;
        }
        .legend-item {
            display: flex;
            align-items: center;
            margin: 8px 0;
        }
        .legend-color {
            width: 20px;
            height: 20px;
            margin-right: 10px;
            border-radius: 3px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📊 Backtest - Stratégie FVG Multi-Timeframe</h1>
        <p style="color: #666;">Timeframe: ${timeframe} | Symbole: BTC/USDT</p>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-label">Période</div>
                <div class="stat-value">${results.numberOfDays.toFixed(1)} j</div>
            </div>
            <div class="stat-card ${results.totalReturn > 0 ? 'positive' : 'negative'}">
                <div class="stat-label">Rendement Total</div>
                <div class="stat-value">${results.totalReturn.toFixed(2)}%</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Capital Final</div>
                <div class="stat-value">${results.finalCapital.toFixed(0)} $</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Nombre de Trades</div>
                <div class="stat-value">${results.totalTrades}</div>
            </div>
            <div class="stat-card ${results.winRate >= 50 ? 'positive' : 'negative'}">
                <div class="stat-label">Win Rate</div>
                <div class="stat-value">${results.winRate.toFixed(1)}%</div>
            </div>
            <div class="stat-card negative">
                <div class="stat-label">Commissions</div>
                <div class="stat-value">-${results.totalCommissions ? results.totalCommissions.toFixed(2) : '0.00'} $</div>
            </div>
            <div class="stat-card negative">
                <div class="stat-label">Drawdown Max</div>
                <div class="stat-value">${results.maxDrawdown.toFixed(2)}%</div>
            </div>
            <div class="stat-card ${results.avgPnL > 0 ? 'positive' : 'negative'}">
                <div class="stat-label">P&L Moyen</div>
                <div class="stat-value">${results.avgPnL.toFixed(2)} $</div>
            </div>
        </div>

        <div class="legend">
            <h3>Légende</h3>
            <div class="legend-item">
                <div class="legend-color" style="background: rgba(0, 255, 0, 0.3);"></div>
                <span>Zone FVG Bullish (achat potentiel)</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: rgba(255, 0, 0, 0.3);"></div>
                <span>Zone FVG Bearish (vente potentielle)</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: green;"></div>
                <span>▲ Entrée LONG</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: red;"></div>
                <span>▼ Entrée SHORT</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: lightgreen;"></div>
                <span>✕ Sortie profitable</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: lightcoral;"></div>
                <span>✕ Sortie en perte</span>
            </div>
        </div>

        <div id="priceChart" class="chart"></div>
        ${equityTrace ? '<div id="equityChart" class="chart"></div>' : ''}
    </div>

    <script>
        const traces = ${JSON.stringify(traces)};
        
        const priceLayout = {
            title: 'Graphique de Prix avec FVG et Trades',
            xaxis: {
                title: 'Date',
                rangeslider: { visible: false },
                domain: [0, 1]
            },
            yaxis: {
                title: 'Prix (USDT)',
                domain: ${equityTrace ? '[0.3, 1]' : '[0, 1]'}
            },
            ${equityTrace ? `
            xaxis2: {
                title: 'Date',
                domain: [0, 1]
            },
            yaxis2: {
                title: 'Equity (USDT)',
                domain: [0, 0.25]
            },
            ` : ''}
            height: ${equityTrace ? '900' : '600'},
            showlegend: true,
            legend: {
                x: 0,
                y: 1,
                bgcolor: 'rgba(255, 255, 255, 0.8)'
            },
            hovermode: 'x unified'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('priceChart', traces, priceLayout, config);
    </script>
</body>
</html>`;
  }
}

module.exports = Visualizer;
