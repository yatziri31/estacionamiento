const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Imágenes a optimizar
const images = [
  'assets/img/park.png',
  'assets/img/registro.png'
];

async function optimizeImages() {
  for (const imagePath of images) {
    try {
      console.log(`Optimizando ${imagePath}...`);
      
      // Redimensionar y optimizar la imagen
      await sharp(imagePath)
        .resize(512) // Redimensionar a un tamaño más pequeño
        .png({ quality: 80, compressionLevel: 9 }) // Optimizar PNG
        .toFile(imagePath + '.optimized');
      
      // Reemplazar la imagen original con la optimizada
      fs.unlinkSync(imagePath);
      fs.renameSync(imagePath + '.optimized', imagePath);
      
      console.log(`✅ ${imagePath} optimizada correctamente`);
    } catch (error) {
      console.error(`❌ Error al optimizar ${imagePath}:`, error);
    }
  }
}

optimizeImages().then(() => {
  console.log('Proceso de optimización completado');
});
