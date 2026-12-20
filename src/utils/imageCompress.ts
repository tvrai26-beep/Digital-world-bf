const MAX_RAW_BYTES = 10 * 1024 * 1024;
const MAX_DIMENSION = 900;
const MAX_DATA_URL_LENGTH = 220_000;

export function isValidSupportImageDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 240_000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

export async function compressSupportImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Veuillez sélectionner une image valide (JPG, PNG ou WebP).');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image trop volumineuse (maximum 10 Mo).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Impossible de lire ce fichier image.'));
    };
    reader.onerror = () => reject(new Error('Erreur lors de la lecture de l’image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Format d’image non pris en charge.'));
    el.src = dataUrl;
  });

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Impossible de préparer l’image pour l’envoi.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.74, 0.58, 0.44];
  for (const q of qualities) {
    const candidate = canvas.toDataURL('image/jpeg', q);
    if (candidate.length <= MAX_DATA_URL_LENGTH) {
      return candidate;
    }
  }

  // Fallback: downscale further for very detailed screenshots
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = Math.max(1, Math.round(width * 0.65));
  smallCanvas.height = Math.max(1, Math.round(height * 0.65));
  const smallCtx = smallCanvas.getContext('2d');
  if (!smallCtx) {
    throw new Error('Image trop lourde après compression. Essayez une capture plus légère.');
  }
  smallCtx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height);
  const compact = smallCanvas.toDataURL('image/jpeg', 0.5);
  if (compact.length <= MAX_DATA_URL_LENGTH) {
    return compact;
  }

  throw new Error('Image trop lourde après compression. Essayez une capture plus petite.');
}
