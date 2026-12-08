import content from '../data/content.json';

// All site content lives in data/content.json. Edit it and push; Vercel rebuilds the site.
export async function getContent() {
  return content;
}
