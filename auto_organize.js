/**
 * Script de réorganisation automatique
 * Détecte les fichiers existants et les organise
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Analyse du projet...\n');

// Lister tous les fichiers à la racine
const rootFiles = fs.readdirSync('.').filter(file => {
  const stat = fs.statSync(file);
  return stat.isFile() && file !== 'auto_organize.js' && file !== 'reorganize.js';
});

console.log('📁 Fichiers trouvés à la racine:\n');
rootFiles.forEach(file => console.log(`   ${file}`));

console.log('\n📂 Dossiers existants:\n');
const dirs = fs.readdirSync('.').filter(file => {
  const stat = fs.statSync(file);
  return stat.isDirectory() && file !== 'node_modules' && file !== 'cache' && file !== '.git';
});
dirs.forEach(dir => {
  const files = fs.readdirSync(dir);
  console.log(`   ${dir}/ (${files.length} fichiers)`);
});

console.log('\n✅ Analyse terminée\n');
console.log('📊 Structure actuelle du projet:\n');
console.log('mon-bot-trading/');
rootFiles.forEach(file => console.log(`├── ${file}`));
dirs.forEach(dir => console.log(`├── ${dir}/`));
console.log('└── node_modules/\n');
