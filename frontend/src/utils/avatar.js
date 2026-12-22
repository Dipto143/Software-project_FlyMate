// Profile photo helpers — stored per user in localStorage as a resized square data URL.
const AVATAR_KEY = (userId) => `flymate_avatar_${userId || 'guest'}`;
export const AVATAR_EVENT = 'flymate-avatar-changed';

export function getAvatar(userId) {
  try {
    return localStorage.getItem(AVATAR_KEY(userId)) || '';
  } catch {
    return '';
  }
}

export function saveAvatar(userId, dataUrl) {
  try {
    if (dataUrl) localStorage.setItem(AVATAR_KEY(userId), dataUrl);
    else localStorage.removeItem(AVATAR_KEY(userId));
  } catch {
    throw new Error('Could not save the photo in this browser (storage is full or unavailable).');
  }
  window.dispatchEvent(new Event(AVATAR_EVENT));
}

// Reads an image File and returns a centre-cropped square data URL (default 256×256 JPEG).
export function fileToSquareDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = Math.max(0, Math.floor((img.width - side) / 2));
        const sy = Math.max(0, Math.floor((img.height - side) / 2));
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Your browser cannot process images.')); return; }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
