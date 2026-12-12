const MAX_SIDE = 640;

/** Reads an image with FileReader and returns a reduced JPEG dataURL (keeps localStorage small). */
export function readImageAsDataUrl(file: File, maxSide = MAX_SIDE): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Ese archivo no es una imagen válida.'));
      image.onload = () => resolve(downscale(image, maxSide));
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function downscale(image: HTMLImageElement, maxSide: number): string {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}
