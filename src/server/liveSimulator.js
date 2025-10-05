const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const DataFetcher = require('../core/dataFetcher');
const FVGStrategy = require('../core/fvgStrategy');
const FVGDetector = require('../core/fvgDetector');

/**
 * Simulateur de trading en temps réel
 * Affiche les graphiques 1H et 1M en direct avec les ordres
 */
class LiveSimulator {
  constructor(config = {}) {
    this.config = {
      symbol: 'BTC/USDT',
      port: 3000,
      initialCapital: 10000,
      speed: 1, // Vitesse de simulation (1 = normal, 2 = 2x, etc.)
      ...config
    };

    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIO(this.server);
    
    this.dataFetcher = new DataFetcher();
    this.strategy = new FVGStrategy(config.strategyConfig);
    
    this.candles1h = [];
    this.candles1m = [];
    this.currentIndex1m = 0;
    this.currentIndex1h = 0;
    this.displayedCandles1h = [];
    this.isRunning = false;
    this.speed = this.config.speed;
    this.capital = this.config.initialCapital;
    
    this.setupRoutes();
    this.setupSocketHandlers();
  }

  /**
   * Configure les routes Express
   */
  setupRoutes() {
    const path = require('path');
    const publicPath = path.join(__dirname, '../../public');
    
    this.app.use(express.static(publicPath));
    
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(publicPath, 'live.html'));
    });
  }

  /**
   * Configure les handlers Socket.IO
   */
  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('✅ Client connecté');

      // Envoyer l'état initial (sans les bougies 1H, elles seront envoyées progressivement)
      socket.emit('initial-state', {
        symbol: this.config.symbol,
        capital: this.capital,
        speed: this.speed,
        isRunning: this.isRunning
      });

      // Contrôles
      socket.on('start', () => this.start());
      socket.on('pause', () => this.pause());
      socket.on('reset', () => this.reset());
      socket.on('set-speed', (speed) => this.setSpeed(speed));

      socket.on('disconnect', () => {
        console.log('❌ Client déconnecté');
      });
    });
  }

  /**
   * Charge les données historiques
   */
  async loadData() {
    console.log('📥 Chargement des données...');
    
    // Charger 1H pour 7 jours (24h * 7j = 168 bougies) - plus rapide avec cache
    const ohlcv1h = await this.dataFetcher.fetchCandles(
      this.config.symbol,
      '1h',
      200  // ~8 jours
    );
    this.candles1h = this.dataFetcher.formatCandles(ohlcv1h);
    
    // Charger 1M pour la même période (60min * 200h = 12000 bougies)
    const since = this.candles1h[0].timestamp;
    const ohlcv1m = await this.dataFetcher.fetchCandles(
      this.config.symbol,
      '1m',
      12000,
      since
    );
    this.candles1m = this.dataFetcher.formatCandles(ohlcv1m);
    
    console.log(`✅ ${this.candles1h.length} bougies 1H chargées`);
    console.log(`✅ ${this.candles1m.length} bougies 1M chargées`);
    
    // Analyser le timeframe 1H
    this.strategy.analyzeHigherTimeframe(this.candles1h);
  }

  /**
   * Démarre la simulation
   */
  async start() {
    if (this.isRunning) return;
    
    console.log('▶️  Démarrage de la simulation...');
    this.isRunning = true;
    
    this.io.emit('status', { isRunning: true });
    
    // Boucle de simulation
    this.simulationLoop();
  }

  /**
   * Met en pause la simulation
   */
  pause() {
    console.log('⏸️  Pause');
    this.isRunning = false;
    this.io.emit('status', { isRunning: false });
  }

  /**
   * Réinitialise la simulation
   */
  async reset() {
    console.log('🔄 Réinitialisation...');
    this.pause();
    this.currentIndex1m = 0;
    this.currentIndex1h = 0;
    this.displayedCandles1h = [];
    this.capital = this.config.initialCapital;
    this.strategy = new FVGStrategy(this.config.strategyConfig);
    
    await this.loadData();
    
    this.io.emit('reset', {
      capital: this.capital,
      trades: []
    });
  }

  /**
   * Change la vitesse de simulation
   */
  setSpeed(speed) {
    this.speed = Math.max(0.1, Math.min(100, speed));
    console.log(`⚡ Vitesse: ${this.speed}x`);
    this.io.emit('speed-changed', { speed: this.speed });
  }

  /**
   * Boucle principale de simulation
   */
  async simulationLoop() {
    while (this.isRunning && this.currentIndex1m < this.candles1m.length) {
      const candle = this.candles1m[this.currentIndex1m];
      
      // Mettre à jour le graphique 1H progressivement
      const currentTime1m = candle.timestamp;
      const expectedIndex1h = Math.floor(this.currentIndex1m / 60);
      
      // Ajouter les bougies 1H complètes
      while (this.currentIndex1h < expectedIndex1h && this.currentIndex1h < this.candles1h.length) {
        this.displayedCandles1h.push(this.candles1h[this.currentIndex1h]);
        this.currentIndex1h++;
      }
      
      // Construire la bougie 1H en cours à partir des bougies 1M
      let currentCandle1h = null;
      if (this.currentIndex1h < this.candles1h.length) {
        const startIndex1m = this.currentIndex1h * 60;
        const endIndex1m = this.currentIndex1m + 1;
        const candles1mForCurrentHour = this.candles1m.slice(startIndex1m, endIndex1m);
        
        if (candles1mForCurrentHour.length > 0) {
          // Construire la bougie 1H en cours
          currentCandle1h = {
            timestamp: this.candles1h[this.currentIndex1h].timestamp,
            date: this.candles1h[this.currentIndex1h].date,
            open: candles1mForCurrentHour[0].open,
            high: Math.max(...candles1mForCurrentHour.map(c => c.high)),
            low: Math.min(...candles1mForCurrentHour.map(c => c.low)),
            close: candles1mForCurrentHour[candles1mForCurrentHour.length - 1].close,
            volume: candles1mForCurrentHour.reduce((sum, c) => sum + c.volume, 0),
            isPartial: true // Marquer comme partielle
          };
        }
      }
      
      // Envoyer la mise à jour du graphique 1H
      if (this.displayedCandles1h.length > 0 || currentCandle1h) {
        // Détecter tous les FVG 1H (seulement sur les bougies complètes)
        const FVGDetector = require('../core/fvgDetector');
        const allFVGs1h = FVGDetector.detectFVGs(this.displayedCandles1h);
        
        // Log pour debug
        if (this.currentIndex1m % 60 === 0) { // Log toutes les heures
          console.log(`📊 Bougies 1H affichées: ${this.displayedCandles1h.length}`);
          console.log(`📊 FVG 1H détectés: ${allFVGs1h.length}`);
          if (allFVGs1h.length > 0) {
            console.log(`   Dernier FVG: ${allFVGs1h[allFVGs1h.length - 1].type} à ${allFVGs1h[allFVGs1h.length - 1].bottom.toFixed(2)} - ${allFVGs1h[allFVGs1h.length - 1].top.toFixed(2)}`);
          }
        }
        
        this.io.emit('update-1h', {
          candles: this.displayedCandles1h,
          currentCandle: currentCandle1h,
          fvgs: allFVGs1h,
          currentTime1m: currentTime1m
        });
        
        // Re-analyser le timeframe 1H avec les nouvelles données
        this.strategy.analyzeHigherTimeframe(this.displayedCandles1h);
      }
      
      // Vérifier si on est dans le FVG 1H
      const inFVG = this.strategy.isPriceInH1FVG(candle);
      
      // Chercher un setup si on est dans le FVG et pas de position
      if (inFVG && !this.strategy.currentPosition) {
        const recentCandles = this.candles1m.slice(
          Math.max(0, this.currentIndex1m - 100),
          this.currentIndex1m + 1
        );
        
        const signal = this.strategy.findLowerTimeframeSetup(recentCandles, candle.close);
        
        if (signal) {
          this.strategy.executeTrade(signal, candle);
          
          // Envoyer l'ordre au client
          this.io.emit('new-order', {
            type: signal.type,
            entry: signal.entry,
            stopLoss: signal.stopLoss,
            takeProfit: signal.takeProfit,
            timestamp: candle.timestamp,
            fvg1m: signal.fvg1m,
            choch: signal.choch
          });
        }
      }
      
      // Mettre à jour la position existante
      if (this.strategy.currentPosition) {
        const closedTrade = this.strategy.updatePosition(candle);
        
        if (closedTrade) {
          this.capital += closedTrade.pnl;
          
          // Envoyer la fermeture au client
          this.io.emit('close-order', {
            trade: closedTrade,
            capital: this.capital
          });
        }
      }
      
      // Détecter les FVG 1M pour l'affichage
      const recentCandles1m = this.candles1m.slice(
        Math.max(0, this.currentIndex1m - 100),
        this.currentIndex1m + 1
      );
      const allFVGs1m = FVGDetector.detectFVGs(recentCandles1m);
      
      // Envoyer la nouvelle bougie
      this.io.emit('new-candle', {
        candle: candle,
        index: this.currentIndex1m,
        position: this.strategy.currentPosition,
        capital: this.capital,
        inFVG: inFVG,
        fvgs1m: allFVGs1m.slice(-10) // Les 10 derniers FVG
      });
      
      this.currentIndex1m++;
      
      // Attendre selon la vitesse
      const delay = 1000 / this.speed; // 1 seconde / vitesse
      await this.sleep(delay);
    }
    
    if (this.currentIndex1m >= this.candles1m.length) {
      console.log('✅ Simulation terminée');
      this.pause();
      
      const stats = this.strategy.getStats();
      this.io.emit('simulation-complete', {
        stats: stats,
        finalCapital: this.capital
      });
    }
  }

  /**
   * Pause
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Démarre le serveur
   */
  async listen() {
    await this.loadData();
    
    this.server.listen(this.config.port, () => {
      console.log('\n' + '='.repeat(50));
      console.log('🚀 Simulateur de Trading en Temps Réel');
      console.log('='.repeat(50));
      console.log(`📊 Symbole: ${this.config.symbol}`);
      console.log(`📅 Période: 1 an (${this.candles1h.length} bougies 1H)`);
      console.log(`🌐 URL: http://localhost:${this.config.port}`);
      console.log(`💰 Capital: ${this.config.initialCapital} USDT`);
      console.log('='.repeat(50));
      console.log('\n👉 Ouvrez votre navigateur à l\'URL ci-dessus\n');
    });
  }
}

module.exports = LiveSimulator;
