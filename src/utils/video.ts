export type ParsedVideoSource =
  | { type: 'iframe'; embedUrl: string; provider: 'youtube' | 'vimeo' }
  | { type: 'native'; src: string }
  | { type: 'story'; storyId: string };

export function parseVideoUrl(rawUrl: string): ParsedVideoSource {
  const url = (rawUrl || '').trim();

  if (!url || url.startsWith('story://')) {
    return { type: 'story', storyId: url.replace('story://', '') || 'default' };
  }

  // YouTube regular, share links, and Shorts
  const ytPatterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of ytPatterns) {
    const match = url.match(pattern);
    if (match?.[1]) {
      return {
        type: 'iframe',
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1`,
      };
    }
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      type: 'iframe',
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&title=0&byline=0`,
    };
  }

  // Direct video file (.mp4, .webm, .ogg, or signed storage URLs)
  if (/^https?:\/\//i.test(url)) {
    return { type: 'native', src: url };
  }

  return { type: 'story', storyId: 'default' };
}
