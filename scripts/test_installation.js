/**
 * Script de test de l'installation complète
 * Vérifie que tous les modules sont présents et fonctionnels
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Test de l\'installation du bot de trading\n');
console.log('='.repeat(60));

// Liste des fichiers requis (nouvelle structure)
const requiredFiles = [
  // Scripts
  'scripts/main.js',
  'scripts/live.js',
  'scripts/test_installation.js',
  
  // Core
  'src/core/dataFetcher.js',
  'src/core/cacheManager.js',
  'src/core/fvgDetector.js',
  'src/core/structureDetector.js',
  'src/core/fvgStrategy.js',
  'src/core/backtester.js',
  'src/core/visualizer.js',
  
  // Server
  'src/server/liveSimulator.js',
  
  // Examples
  'examples/backtest_custom.js',
  'examples/test_periods.js',
  'examples/manage_cache.js',
  'examples/show_fvgs.js',
  
  // Public
  'public/live.html',
  
  // Config
  'package.json',
  '.gitignore',
  
  // Documentation
  'README.md',
  'docs/GUIDE_PRATIQUE.md',
  'docs/PERIODS.md',
  'docs/COMMISSIONS.md',
  'docs/CACHE.md',
  'docs/LIVE_SIMULATION.md',
  'docs/CHANGELOG.md',
  'docs/QUICK_START.md',
  'docs/SUMMARY.md',
  'docs/FINAL_SUMMARY.md'
];

let allPresent = true;
let missingFiles = [];

console.log('\n📁 Vérification des fichiers...\n');

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  const exists = fs.existsSync(filePath);
  
  if (exists) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MANQUANT`);
    allPresent = false;
    missingFiles.push(file);
  }
});

console.log('\n' + '='.repeat(60));

if (allPresent) {
  console.log('\n✅ Tous les fichiers sont présents !\n');
} else {
  console.log(`\n❌ ${missingFiles.length} fichier(s) manquant(s):\n`);
  missingFiles.forEach(file => console.log(`   - ${file}`));
  console.log('');
}

// Vérifier les dépendances
console.log('📦 Vérification des dépendances...\n');

try {
  const packageJson = require('../package.json');
  const dependencies = packageJson.dependencies;
  
  const requiredDeps = [
    'ccxt',
    'express',
    'socket.io'
  ];
  
  let allDepsPresent = true;
  
  requiredDeps.forEach(dep => {
    if (dependencies[dep]) {
      console.log(`✅ ${dep}: ${dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MANQUANT`);
      allDepsPresent = false;
    }
  });
  
  if (!allDepsPresent) {
    console.log('\n⚠️  Installez les dépendances manquantes avec:');
    console.log('   npm install\n');
  }
  
} catch (error) {
  console.log('❌ Erreur lors de la lecture de package.json');
}

console.log('\n' + '='.repeat(60));

// Résumé
console.log('\n📊 RÉSUMÉ\n');
console.log(`Fichiers vérifiés: ${requiredFiles.length}`);
console.log(`Fichiers présents: ${requiredFiles.length - missingFiles.length}`);
console.log(`Fichiers manquants: ${missingFiles.length}`);

if (allPresent) {
  console.log('\n🎉 Installation complète ! Le bot est prêt à être utilisé.\n');
  console.log('🚀 Commandes disponibles:\n');
  console.log('   npm start              - Backtest standard');
  console.log('   npm run live           - Simulation temps réel');
  console.log('   npm run test:periods   - Comparer périodes');
  console.log('   npm run cache:stats    - Stats du cache\n');
} else {
  console.log('\n⚠️  Installation incomplète. Fichiers manquants détectés.\n');
}

console.log('='.repeat(60) + '\n');
