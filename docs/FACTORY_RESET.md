# 🔄 Factory Reset - Réinitialisation Complète

## 🎯 Quand faire un Factory Reset ?

- Installation corrompue
- Erreurs persistantes
- Vouloir repartir de zéro
- Après une mise à jour majeure

## ⚠️ ATTENTION

Le factory reset va :
- ✅ Supprimer le cache
- ✅ Supprimer les fichiers HTML générés
- ✅ Supprimer node_modules
- ❌ **NE PAS** supprimer les fichiers source
- ❌ **NE PAS** supprimer la configuration

## 🔧 Procédure Complète

### Étape 1 : Nettoyer le projet

```bash
# Supprimer le cache
rm -rf cache/

# Supprimer les résultats de backtest
rm -f backtest_*.html

# Supprimer node_modules
rm -rf node_modules/

# Supprimer package-lock.json
rm -f package-lock.json
```

### Étape 2 : Réinstaller

```bash
# Réinstaller les dépendances
npm install
```

### Étape 3 : Vérifier l'installation

```bash
# Tester l'installation
npm test
```

### Étape 4 : Test fonctionnel

```bash
# Test backtest
npm start

# Test simulation
npm run live
```

## 🚀 Script Automatique

### Linux / Mac

Créez un fichier `factory_reset.sh` :

```bash
#!/bin/bash

echo "🔄 Factory Reset du Bot de Trading"
echo "=================================="
echo ""

# Confirmation
read -p "⚠️  Êtes-vous sûr ? Cela va supprimer le cache et node_modules (y/N): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "❌ Annulé"
    exit 0
fi

echo ""
echo "🧹 Nettoyage..."

# Supprimer cache
if [ -d "cache" ]; then
    rm -rf cache/
    echo "✅ Cache supprimé"
fi

# Supprimer HTML
rm -f backtest_*.html
echo "✅ Fichiers HTML supprimés"

# Supprimer node_modules
if [ -d "node_modules" ]; then
    rm -rf node_modules/
    echo "✅ node_modules supprimé"
fi

# Supprimer package-lock
if [ -f "package-lock.json" ]; then
    rm -f package-lock.json
    echo "✅ package-lock.json supprimé"
fi

echo ""
echo "📦 Réinstallation des dépendances..."
npm install

echo ""
echo "✅ Vérification de l'installation..."
npm test

echo ""
echo "🎉 Factory Reset terminé !"
echo ""
echo "🚀 Vous pouvez maintenant utiliser:"
echo "   npm start      - Backtest"
echo "   npm run live   - Simulation"
```

Puis :
```bash
chmod +x factory_reset.sh
./factory_reset.sh
```

### Windows

Créez un fichier `factory_reset.bat` :

```batch
@echo off
echo 🔄 Factory Reset du Bot de Trading
echo ==================================
echo.

set /p confirm="⚠️  Êtes-vous sûr ? (y/N): "
if /i not "%confirm%"=="y" (
    echo ❌ Annulé
    exit /b
)

echo.
echo 🧹 Nettoyage...

if exist cache rmdir /s /q cache
echo ✅ Cache supprimé

del /q backtest_*.html 2>nul
echo ✅ Fichiers HTML supprimés

if exist node_modules rmdir /s /q node_modules
echo ✅ node_modules supprimé

if exist package-lock.json del /q package-lock.json
echo ✅ package-lock.json supprimé

echo.
echo 📦 Réinstallation des dépendances...
call npm install

echo.
echo ✅ Vérification de l'installation...
call npm test

echo.
echo 🎉 Factory Reset terminé !
echo.
echo 🚀 Vous pouvez maintenant utiliser:
echo    npm start      - Backtest
echo    npm run live   - Simulation
```

Puis double-cliquez sur `factory_reset.bat`

## 📋 Checklist Post-Reset

Après le factory reset, vérifiez :

- [ ] `npm test` réussit
- [ ] `npm start` fonctionne
- [ ] `backtest_results.html` est généré
- [ ] `npm run live` démarre le serveur
- [ ] http://localhost:3000 affiche l'interface
- [ ] Les graphiques s'affichent

## 🐛 Si ça ne fonctionne toujours pas

### 1. Vérifier Node.js

```bash
node --version
# Doit être >= 16.0.0
```

### 2. Vérifier npm

```bash
npm --version
# Doit être >= 8.0.0
```

### 3. Nettoyer le cache npm

```bash
npm cache clean --force
```

### 4. Réinstaller Node.js

Si tout échoue, réinstallez Node.js depuis https://nodejs.org

### 5. Vérifier les permissions

```bash
# Linux/Mac
sudo chown -R $USER:$USER .
chmod -R 755 .
```

## 🔍 Diagnostic Avancé

### Vérifier les fichiers

```bash
npm run test:install
```

### Vérifier les dépendances

```bash
npm list
```

### Vérifier les erreurs

```bash
npm start 2>&1 | tee error.log
```

## 📊 Comparaison Avant/Après

### Avant Reset
```
mon-bot-trading/
├── node_modules/     (peut être corrompu)
├── cache/            (peut être obsolète)
├── backtest_*.html   (anciens résultats)
└── package-lock.json (peut être incompatible)
```

### Après Reset
```
mon-bot-trading/
├── node_modules/     ✅ Fraîchement installé
├── (pas de cache)    ✅ Sera recréé
├── (pas de HTML)     ✅ Sera régénéré
└── package-lock.json ✅ Nouveau
```

## 💡 Conseils

### Faire un Reset Partiel

Si vous voulez juste nettoyer le cache :
```bash
npm run cache:clear
```

Si vous voulez juste réinstaller les dépendances :
```bash
rm -rf node_modules package-lock.json
npm install
```

### Sauvegarder avant Reset

Si vous avez des configurations personnalisées :
```bash
# Sauvegarder main.js
cp main.js main.js.backup

# Faire le reset
./factory_reset.sh

# Restaurer
cp main.js.backup main.js
```

## 🎯 Résultat Attendu

Après un factory reset réussi :

```bash
$ npm test

🔍 Test de l'installation du bot de trading

============================================================

📁 Vérification des fichiers...

✅ main.js
✅ live.js
✅ dataFetcher.js
...
✅ Tous les fichiers sont présents !

📦 Vérification des dépendances...

✅ ccxt: ^4.5.7
✅ express: ^4.18.2
✅ socket.io: ^4.5.4

============================================================

📊 RÉSUMÉ

Fichiers vérifiés: 33
Fichiers présents: 33
Fichiers manquants: 0

🎉 Installation complète ! Le bot est prêt à être utilisé.
```

## ✅ Succès !

Si vous voyez ce message, le factory reset est réussi ! 🎉

Vous pouvez maintenant utiliser le bot normalement.

---

**Bon trading ! 🚀📈**
