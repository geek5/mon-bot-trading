const DataFetcher = require('../src/core/dataFetcher');

/**
 * Script utilitaire pour gérer le cache
 * 
 * Usage:
 *   node examples/manage_cache.js stats    # Afficher les statistiques
 *   node examples/manage_cache.js clean    # Nettoyer les fichiers expirés
 *   node examples/manage_cache.js clear    # Vider tout le cache
 */

async function manageCache() {
  const command = process.argv[2] || 'stats';
  
  const fetcher = new DataFetcher('binance');
  
  console.log('\n🗄️  Gestionnaire de cache\n');
  
  switch (command) {
    case 'stats':
      fetcher.printCacheStats();
      break;
      
    case 'clean':
      console.log('🧹 Nettoyage des fichiers expirés...\n');
      fetcher.cleanCache();
      fetcher.printCacheStats();
      break;
      
    case 'clear':
      console.log('⚠️  Suppression de tout le cache...\n');
      fetcher.clearCache();
      console.log('✅ Cache vidé avec succès\n');
      break;
      
    default:
      console.log('❌ Commande inconnue. Utilisez: stats, clean ou clear\n');
      console.log('Exemples:');
      console.log('  node examples/manage_cache.js stats');
      console.log('  node examples/manage_cache.js clean');
      console.log('  node examples/manage_cache.js clear\n');
  }
}

if (require.main === module) {
  manageCache();
}

module.exports = manageCache;
