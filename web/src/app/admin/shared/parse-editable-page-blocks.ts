import type { AnyBlock } from '../../blocks/block-types';

// Public rendering is tolerant; editing must never silently drop saved content.
export function parseEditablePageBlocks(json: string): AnyBlock[] {
  const parsed: unknown = JSON.parse(json);
  if (!Array.isArray(parsed)) throw new Error('Saved page blocks must be an array.');
  const ids = new Set<string>();
  for (const block of parsed) {
    if (!block || typeof block !== 'object' || Array.isArray(block) ||
        typeof block.id !== 'string' || !block.id.trim() ||
        typeof block.type !== 'string' || !block.type.trim() ||
        !block.content || typeof block.content !== 'object' || Array.isArray(block.content)) {
      throw new Error('Saved page blocks are invalid. No content has been changed.');
    }
    if (ids.has(block.id)) throw new Error('Saved page blocks have duplicate IDs. No content has been changed.');
    ids.add(block.id);
  }
  return parsed as AnyBlock[];
}
