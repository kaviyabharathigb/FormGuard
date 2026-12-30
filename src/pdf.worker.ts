import { preparePdf } from './pdf'
self.onmessage = async ({data})=>{
  try {
    self.postMessage(await preparePdf(data.file,data.limit))
  } catch (error) {
    self.postMessage({error:error instanceof Error ? error.message : 'Unable to prepare PDF.'})
  }
}
