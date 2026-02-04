/**
 * Generate iframe embed code for a wall of love
 */
export function generateEmbedCode(
  wallSlug: string,
  options: {
    width?: string;
    height?: string;
  } = {},
): string {
  const { width = '100%', height = '600px' } = options;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const embedUrl = `${baseUrl}/embed/wall/${wallSlug}`;

  return `<iframe
  src="${embedUrl}"
  width="${width}"
  height="${height}"
  frameborder="0"
  scrolling="auto"
  style="border: none; border-radius: 8px;"
  title="Wall of Love"
></iframe>`;
}
