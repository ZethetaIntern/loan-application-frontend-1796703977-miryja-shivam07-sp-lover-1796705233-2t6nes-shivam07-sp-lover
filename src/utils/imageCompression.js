export async function compressImage(file) {
  if (!file || !['image/jpeg', 'image/png'].includes(file.type)) {
    return { file, originalSize: file?.size || 0, compressedSize: file?.size || 0 };
  }

  const originalSize = file.size;
  const imgUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = imgUrl;
    });

    const MAX_WIDTH = 1200;
    let { width, height } = img;
    if (width > MAX_WIDTH) {
      height = Math.round((height * MAX_WIDTH) / width);
      width = MAX_WIDTH;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.7;
    let blob = await new Promise((res) => {
      canvas.toBlob(res, 'image/jpeg', quality);
    });

    while (blob && blob.size > 2 * 1024 * 1024 && quality > 0.3) {
      quality = Math.max(0.3, Number((quality - 0.1).toFixed(1)));
      // eslint-disable-next-line no-await-in-loop
      blob = await new Promise((res) => {
        canvas.toBlob(res, 'image/jpeg', quality);
      });
    }

    const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      originalSize,
      compressedSize: compressedFile.size,
    };
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}