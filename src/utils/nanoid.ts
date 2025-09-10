// Tiny nanoid replacement (not cryptographically secure) for offline/demo use
export function nanoid(size = 10): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < size; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}
