const DataFetcher = require('./src/core/dataFetcher');
const FVGDetector = require('./src/core/fvgDetector');

/**
 * Script de test pour vérifier la détection des FVG
 */
async function testFVGDisplay() {
  console.log('🧪 Test de détection des FVG\n');
  
  const fetcher = new DataFetcher();
  
  // Récupérer les données 1H
  console.log('📥 Récupération des données 1H...');
  const ohlcv1h = await fetcher.fetchCandles('BTC/USDT', '1h', 200);
  const candles1h = fetcher.formatCandles(ohlcv1h);
  
  console.log(`✅ ${candles1h.length} bougies 1H récupérées\n`);
  
  // Détecter les FVG
  console.log('🔍 Détection des FVG...');
  const fvgs = FVGDetector.detectFVGs(candles1h);
  
  console.log(`✅ ${fvgs.length} FVG détectés\n`);
  
  if (fvgs.length === 0) {
    console.log('❌ PROBLÈME: Aucun FVG détecté !');
    return;
  }
  
  // Afficher les 5 derniers FVG
  console.log('📊 Les 5 derniers FVG détectés:');
  console.log('='.repeat(60));
  
  const lastFVGs = fvgs.slice(-5);
  lastFVGs.forEach((fvg, idx) => {
    const emoji = fvg.type === 'bullish' ? '🟢' : '🔴';
    console.log(`\n${emoji} FVG #${fvgs.length - 5 + idx + 1} - ${fvg.type.toUpperCase()}`);
    console.log(`   Index: ${fvg.index}`);
    console.log(`   Date: ${fvg.date}`);
    console.log(`   Timestamp: ${fvg.timestamp} (${Math.floor(fvg.timestamp / 1000)} secondes)`);
    console.log(`   Zone: ${fvg.bottom.toFixed(2)} - ${fvg.top.toFixed(2)}`);
    console.log(`   Hauteur: ${(fvg.top - fvg.bottom).toFixed(2)}`);
  });
  
  console.log('\n' + '='.repeat(60));
  
  // Vérifier les timestamps
  console.log('\n🕐 Vérification des timestamps:');
  const firstCandle = candles1h[0];
  const lastCandle = candles1h[candles1h.length - 1];
  
  console.log(`   Première bougie: ${firstCandle.date}`);
  console.log(`   Timestamp: ${firstCandle.timestamp} (${Math.floor(firstCandle.timestamp / 1000)} sec)`);
  console.log(`   Dernière bougie: ${lastCandle.date}`);
  console.log(`   Timestamp: ${lastCandle.timestamp} (${Math.floor(lastCandle.timestamp / 1000)} sec)`);
  
  // Vérifier si les FVG sont dans la plage visible
  console.log('\n📍 Vérification de la visibilité des FVG:');
  const firstFVGTime = fvgs[0].timestamp;
  const lastFVGTime = fvgs[fvgs.length - 1].timestamp;
  
  console.log(`   Premier FVG: ${new Date(firstFVGTime)}`);
  console.log(`   Dernier FVG: ${new Date(lastFVGTime)}`);
  console.log(`   Plage de temps: ${((lastFVGTime - firstFVGTime) / (1000 * 60 * 60)).toFixed(1)} heures`);
  
  // Test de dessin (simuler ce que fait le client)
  console.log('\n🎨 Simulation du dessin des rectangles:');
  const testFVG = fvgs[fvgs.length - 1];
  const fvgStartTime = Math.floor(testFVG.timestamp / 1000) + 3600;
  const maxDuration = 5 * 3600;
  const maxEndTime = fvgStartTime + maxDuration;
  const lastTime = Math.floor(lastCandle.timestamp / 1000);
  const endTime = Math.min(maxEndTime, lastTime);
  
  console.log(`   FVG de test: ${testFVG.type} à ${testFVG.bottom.toFixed(2)} - ${testFVG.top.toFixed(2)}`);
  console.log(`   Start time: ${fvgStartTime} (${new Date(fvgStartTime * 1000)})`);
  console.log(`   End time: ${endTime} (${new Date(endTime * 1000)})`);
  console.log(`   Durée: ${((endTime - fvgStartTime) / 3600).toFixed(1)} heures`);
  
  if (endTime <= fvgStartTime) {
    console.log('   ⚠️ PROBLÈME: endTime <= startTime, le rectangle ne sera pas visible !');
  } else {
    console.log('   ✅ Rectangle valide');
  }
  
  console.log('\n✅ Test terminé\n');
}

testFVGDisplay().catch(error => {
  console.error('❌ Erreur:', error);
  process.exit(1);
});
