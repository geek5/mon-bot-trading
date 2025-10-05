const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Gestionnaire de cache pour les données OHLCV
 * Permet de sauvegarder et récupérer les bougies en local
 */
class CacheManager {
  constructor(config = {}) {
    this.config = {
      enabled: true,
      cacheDir: './cache',
      maxAge: 3600000, // 1 heure par défaut (en ms)
      ...config
    };

    // Créer le dossier de cache s'il n'existe pas
    if (this.config.enabled && !fs.existsSync(this.config.cacheDir)) {
      fs.mkdirSync(this.config.cacheDir, { recursive: true });
    }
  }

  /**
   * Génère une clé de cache unique basée sur les paramètres
   * @param {string} symbol - Symbole (ex: 'BTC/USDT')
   * @param {string} timeframe - Timeframe (ex: '1h')
   * @param {number} limit - Nombre de bougies
   * @param {number} since - Timestamp de début
   * @returns {string} Clé de cache
   */
  generateCacheKey(symbol, timeframe, limit, since) {
    const data = `${symbol}_${timeframe}_${limit}_${since || 'latest'}`;
    return crypto.createHash('md5').update(data).digest('hex');
  }

  /**
   * Obtient le chemin du fichier de cache
   * @param {string} cacheKey - Clé de cache
   * @returns {string} Chemin du fichier
   */
  getCacheFilePath(cacheKey) {
    return path.join(this.config.cacheDir, `${cacheKey}.json`);
  }

  /**
   * Vérifie si le cache existe et est valide
   * @param {string} cacheKey - Clé de cache
   * @returns {boolean} True si le cache est valide
   */
  isCacheValid(cacheKey) {
    if (!this.config.enabled) return false;

    const filePath = this.getCacheFilePath(cacheKey);
    
    if (!fs.existsSync(filePath)) {
      return false;
    }

    // Vérifier l'âge du cache
    const stats = fs.statSync(filePath);
    const age = Date.now() - stats.mtimeMs;
    
    return age < this.config.maxAge;
  }

  /**
   * Récupère les données du cache
   * @param {string} symbol - Symbole
   * @param {string} timeframe - Timeframe
   * @param {number} limit - Nombre de bougies
   * @param {number} since - Timestamp de début
   * @returns {Array|null} Données en cache ou null
   */
  get(symbol, timeframe, limit, since) {
    if (!this.config.enabled) return null;

    const cacheKey = this.generateCacheKey(symbol, timeframe, limit, since);
    
    if (!this.isCacheValid(cacheKey)) {
      return null;
    }

    try {
      const filePath = this.getCacheFilePath(cacheKey);
      const data = fs.readFileSync(filePath, 'utf8');
      const cached = JSON.parse(data);
      
      console.log(`✓ Cache hit: ${symbol} ${timeframe} (${cached.data.length} bougies)`);
      return cached.data;
    } catch (error) {
      console.error(`Erreur lecture cache: ${error.message}`);
      return null;
    }
  }

  /**
   * Sauvegarde les données dans le cache
   * @param {string} symbol - Symbole
   * @param {string} timeframe - Timeframe
   * @param {number} limit - Nombre de bougies
   * @param {number} since - Timestamp de début
   * @param {Array} data - Données à sauvegarder
   */
  set(symbol, timeframe, limit, since, data) {
    if (!this.config.enabled) return;

    const cacheKey = this.generateCacheKey(symbol, timeframe, limit, since);
    const filePath = this.getCacheFilePath(cacheKey);

    const cacheData = {
      symbol,
      timeframe,
      limit,
      since,
      timestamp: Date.now(),
      data
    };

    try {
      fs.writeFileSync(filePath, JSON.stringify(cacheData), 'utf8');
      console.log(`✓ Cache saved: ${symbol} ${timeframe} (${data.length} bougies)`);
    } catch (error) {
      console.error(`Erreur écriture cache: ${error.message}`);
    }
  }

  /**
   * Vide tout le cache
   */
  clear() {
    if (!this.config.enabled) return;

    try {
      const files = fs.readdirSync(this.config.cacheDir);
      let count = 0;
      
      files.forEach(file => {
        if (file.endsWith('.json')) {
          fs.unlinkSync(path.join(this.config.cacheDir, file));
          count++;
        }
      });
      
      console.log(`✓ Cache vidé: ${count} fichiers supprimés`);
    } catch (error) {
      console.error(`Erreur vidage cache: ${error.message}`);
    }
  }

  /**
   * Supprime les fichiers de cache expirés
   */
  cleanExpired() {
    if (!this.config.enabled) return;

    try {
      const files = fs.readdirSync(this.config.cacheDir);
      let count = 0;
      
      files.forEach(file => {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.config.cacheDir, file);
          const stats = fs.statSync(filePath);
          const age = Date.now() - stats.mtimeMs;
          
          if (age >= this.config.maxAge) {
            fs.unlinkSync(filePath);
            count++;
          }
        }
      });
      
      if (count > 0) {
        console.log(`✓ Cache nettoyé: ${count} fichiers expirés supprimés`);
      }
    } catch (error) {
      console.error(`Erreur nettoyage cache: ${error.message}`);
    }
  }

  /**
   * Obtient les statistiques du cache
   * @returns {Object} Statistiques
   */
  getStats() {
    if (!this.config.enabled) {
      return {
        enabled: false,
        totalFiles: 0,
        totalSize: 0,
        validFiles: 0,
        expiredFiles: 0
      };
    }

    try {
      const files = fs.readdirSync(this.config.cacheDir);
      let totalSize = 0;
      let validFiles = 0;
      let expiredFiles = 0;
      
      files.forEach(file => {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.config.cacheDir, file);
          const stats = fs.statSync(filePath);
          totalSize += stats.size;
          
          const age = Date.now() - stats.mtimeMs;
          if (age < this.config.maxAge) {
            validFiles++;
          } else {
            expiredFiles++;
          }
        }
      });
      
      return {
        enabled: true,
        totalFiles: files.filter(f => f.endsWith('.json')).length,
        totalSize: totalSize,
        totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
        validFiles,
        expiredFiles,
        maxAge: this.config.maxAge,
        maxAgeMinutes: (this.config.maxAge / 60000).toFixed(0)
      };
    } catch (error) {
      console.error(`Erreur stats cache: ${error.message}`);
      return null;
    }
  }

  /**
   * Affiche les statistiques du cache
   */
  printStats() {
    const stats = this.getStats();
    
    if (!stats.enabled) {
      console.log('Cache désactivé');
      return;
    }

    console.log('\n' + '='.repeat(50));
    console.log('📦 STATISTIQUES DU CACHE');
    console.log('='.repeat(50));
    console.log(`Fichiers totaux:     ${stats.totalFiles}`);
    console.log(`Fichiers valides:    ${stats.validFiles}`);
    console.log(`Fichiers expirés:    ${stats.expiredFiles}`);
    console.log(`Taille totale:       ${stats.totalSizeMB} MB`);
    console.log(`Durée de vie:        ${stats.maxAgeMinutes} minutes`);
    console.log('='.repeat(50) + '\n');
  }
}

module.exports = CacheManager;
