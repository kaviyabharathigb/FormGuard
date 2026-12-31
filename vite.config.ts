import { defineConfig } from 'vite'
import { mkdirSync, copyFileSync, cpSync } from 'node:fs'

// Serve OCR assets from the app origin in development and production.
mkdirSync('public/ocr',{recursive:true})
for (const path of [
  'tesseract.js/dist/worker.min.js',
  'tesseract.js/dist/worker.min.js.LICENSE.txt',
  'tesseract.js-core/tesseract-core-lstm.wasm.js',
  '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'
]) copyFileSync('node_modules/'+path,'public/ocr/'+path.split('/').pop())

// Bundle PDF.js lookup tables, fonts and decoders locally for offline rendering.
mkdirSync('public/pdfjs',{recursive:true})
for(const asset of ['cmaps','iccs','standard_fonts','wasm','LICENSE']){
  cpSync('node_modules/pdfjs-dist/'+asset,'public/pdfjs/'+asset,{recursive:true})
}

export default defineConfig({
  publicDir: 'public',
  optimizeDeps: { include: ['pdf-lib','tesseract.js','pdfjs-dist'] }
})
