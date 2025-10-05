/**
 * Script de réorganisation du projet
 * Déplace les fichiers dans une structure de dossiers claire
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔄 Réorganisation du projet\n');
console.log('='.repeat(60));

// Nouvelle structure
const structure = {
  'src/': {
    'core/': [
      'dataFetcher.js',
      'cacheManager.js',
      'fvgDetector.js',
      'structureDetector.js',
      'fvgStrategy.js',
      'backtester.js',
      'visualizer.js'
    ],
    'server/': [
      'liveSimulator.js'
    ]
  },
  'scripts/': [
    'main.js',
    'live.js',
    'test_installation.js'
  ],
  'docs/': [
    'README.md',
    'GUIDE_PRATIQUE.md',
    'PERIODS.md',
    'COMMISSIONS.md',
    'CACHE.md',
    'LIVE_SIMULATION.md',
    'CHANGELOG.md',
    'QUICK_START.md',
    'SUMMARY.md',
    'FINAL_SUMMARY.md',
    'INSTALL.md',
    'FACTORY_RESET.md'
  ],
  'examples/': [
    'examples/backtest_custom.js',
    'examples/test_periods.js',
    'examples/manage_cache.js',
    'examples/show_fvgs.js'
  ],
  'public/': [
    'public/live.html'
  ],
  'config/': [
    'package.json',
    '.gitignore'
  ]
};

// Fonction pour créer un dossier s'il n'existe pas
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Dossier créé: ${dir}`);
  }
}

// Fonction pour déplacer un fichier
function moveFile(from, to) {
  try {
    if (fs.existsSync(from)) {
      ensureDir(path.dirname(to));
      fs.renameSync(from, to);
      console.log(`📦 ${from} → ${to}`);
      return true;
    } else {
      console.log(`⚠️  Fichier non trouvé: ${from}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Erreur: ${from} → ${to}`, error.message);
    return false;
  }
}

console.log('\n📁 Création de la structure de dossiers...\n');

// Créer tous les dossiers
Object.keys(structure).forEach(dir => {
  ensureDir(dir);
  if (typeof structure[dir] === 'object' && !Array.isArray(structure[dir])) {
    Object.keys(structure[dir]).forEach(subdir => {
      ensureDir(path.join(dir, subdir));
    });
  }
});

console.log('\n📦 Déplacement des fichiers...\n');

let moved = 0;
let errors = 0;

// Déplacer les fichiers
Object.keys(structure).forEach(dir => {
  const items = structure[dir];
  
  if (Array.isArray(items)) {
    // Dossier simple
    items.forEach(file => {
      const from = file;
      const to = path.join(dir, path.basename(file));
      if (moveFile(from, to)) moved++;
      else errors++;
    });
  } else {
    // Dossier avec sous-dossiers
    Object.keys(items).forEach(subdir => {
      items[subdir].forEach(file => {
        const from = file;
        const to = path.join(dir, subdir, file);
        if (moveFile(from, to)) moved++;
        else errors++;
      });
    });
  }
});

console.log('\n' + '='.repeat(60));
console.log(`\n📊 Résumé: ${moved} fichiers déplacés, ${errors} erreurs\n`);

if (errors === 0) {
  console.log('✅ Réorganisation terminée avec succès !\n');
  console.log('📁 Nouvelle structure:\n');
  console.log('mon-bot-trading/');
  console.log('├── src/');
  console.log('│   ├── core/        # Modules principaux');
  console.log('│   └── server/      # Serveur de simulation');
  console.log('├── scripts/         # Scripts de lancement');
  console.log('├── examples/        # Exemples et tests');
  console.log('├── docs/            # Documentation');
  console.log('├── public/          # Interface web');
  console.log('├── config/          # Configuration');
  console.log('├── cache/           # Cache (auto-généré)');
  console.log('└── node_modules/    # Dépendances\n');
  
  console.log('⚠️  IMPORTANT: Mettez à jour les imports dans les fichiers !\n');
} else {
  console.log('⚠️  Réorganisation terminée avec des erreurs.\n');
}

console.log('='.repeat(60) + '\n');
