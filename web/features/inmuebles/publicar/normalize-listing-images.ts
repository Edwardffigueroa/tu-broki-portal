const MAX_EDGE_PX = 1920
const TARGET_MAX_BYTES = 1.4 * 1024 * 1024

function blobName(blob: Blob, index: number): string {
  if (typeof File !== 'undefined' && blob instanceof File && blob.name) return blob.name
  const named = blob as Blob & { name?: string }
  if (typeof named.name === 'string' && named.name.trim()) return named.name
  return `foto-${index + 1}.jpg`
}

async function loadImageBitmap(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(blob, { imageOrientation: 'from-image' })
    } catch {
      try {
        return await createImageBitmap(blob)
      } catch {
        // fall through
      }
    }
  }
  const url = URL.createObjectURL(blob)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'))
      el.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('JPEG_ENCODE_FAILED'))
        else resolve(blob)
      },
      'image/jpeg',
      quality
    )
  })
}

export async function normalizeListingImageToJpeg(input: Blob, index: number): Promise<File | null> {
  let bitmap: ImageBitmap | HTMLImageElement
  try {
    bitmap = await loadImageBitmap(input)
  } catch {
    return null
  }

  const srcW = bitmap instanceof HTMLImageElement ? bitmap.naturalWidth : bitmap.width
  const srcH = bitmap instanceof HTMLImageElement ? bitmap.naturalHeight : bitmap.height
  if (!srcW || !srcH) {
    if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()
    return null
  }

  const scale = Math.min(1, MAX_EDGE_PX / Math.max(srcW, srcH))
  const width = Math.max(1, Math.round(srcW * scale))
  const height = Math.max(1, Math.round(srcH * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()
    return null
  }
  ctx.drawImage(bitmap as CanvasImageSource, 0, 0, width, height)
  if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()

  let quality = 0.82
  let out = await canvasToJpegBlob(canvas, quality)
  while (out.size > TARGET_MAX_BYTES && quality > 0.45) {
    quality -= 0.12
    out = await canvasToJpegBlob(canvas, quality)
  }

  const base = blobName(input, index).replace(/\.[^.]+$/, '') || `foto-${index + 1}`
  return new File([out], `${base}.jpg`, { type: 'image/jpeg', lastModified: Date.now() })
}

export async function normalizeListingImages(inputs: File[]): Promise<{
  files: File[]
  failedNames: string[]
}> {
  const files: File[] = []
  const failedNames: string[] = []
  for (let i = 0; i < inputs.length; i++) {
    const file = inputs[i]
    if (!file) continue
    const normalized = await normalizeListingImageToJpeg(file, i)
    if (!normalized) {
      failedNames.push(blobName(file, i))
      continue
    }
    files.push(normalized)
  }
  return { files, failedNames }
}
