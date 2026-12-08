import { browser } from 'wxt/browser';

export interface SavedLink {
  id: string;
  name: string;
  url: string;
  createdAt: number;
}

const STORAGE_KEY = 'savedLinks';

function isSavedLink(value: unknown): value is SavedLink {
  if (typeof value !== 'object' || value === null) return false;
  const link = value as Record<string, unknown>;
  return (
    typeof link.id === 'string' &&
    typeof link.name === 'string' &&
    typeof link.url === 'string' &&
    typeof link.createdAt === 'number'
  );
}

export function validateLinkUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Enter a valid URL starting with http:// or https://.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http:// and https:// links can be saved.');
  }

  return url.toString();
}

function validateName(value: string): string {
  const name = value.trim();
  if (!name) throw new Error('Enter a name for this link.');
  if (name.length > 120) throw new Error('Link names must be 120 characters or fewer.');
  return name;
}

export async function getSavedLinks(): Promise<SavedLink[]> {
  const stored = await browser.storage.local.get(STORAGE_KEY);
  const value: unknown = stored[STORAGE_KEY];
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every(isSavedLink)) {
    throw new Error('Saved links could not be read because the stored data is invalid.');
  }
  return value;
}

async function writeSavedLinks(links: SavedLink[]): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEY]: links });
}

export async function addSavedLink(name: string, url: string): Promise<SavedLink> {
  const link: SavedLink = {
    id: crypto.randomUUID(),
    name: validateName(name),
    url: validateLinkUrl(url),
    createdAt: Date.now(),
  };
  const links = await getSavedLinks();
  await writeSavedLinks([link, ...links]);
  return link;
}

export async function renameSavedLink(id: string, name: string): Promise<void> {
  const links = await getSavedLinks();
  if (!links.some((link) => link.id === id)) {
    throw new Error('That saved link could not be found.');
  }

  const updatedLinks = links.map((link) =>
    link.id === id ? { ...link, name: validateName(name) } : link,
  );
  await writeSavedLinks(updatedLinks);
}

export async function removeSavedLink(id: string): Promise<void> {
  const links = await getSavedLinks();
  if (!links.some((link) => link.id === id)) {
    throw new Error('That saved link could not be found.');
  }
  await writeSavedLinks(links.filter((link) => link.id !== id));
}
