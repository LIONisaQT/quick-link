import { browser } from 'wxt/browser';
import {
  addSavedLink,
  getSavedLinks,
  removeSavedLink,
  renameSavedLink,
  validateLinkUrl,
  type SavedLink,
} from '../../lib/links';
import './style.css';

function requiredElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`The popup UI is missing ${selector}.`);
  return element;
}

const form = requiredElement<HTMLFormElement>('#add-form');
const nameInput = requiredElement<HTMLInputElement>('#link-name');
const urlInput = requiredElement<HTMLInputElement>('#link-url');
const currentTabButton = requiredElement<HTMLButtonElement>('#current-tab');
const linkList = requiredElement<HTMLUListElement>('#link-list');
const emptyState = requiredElement<HTMLParagraphElement>('#empty-state');
const linkCount = requiredElement<HTMLSpanElement>('#link-count');
const status = requiredElement<HTMLParagraphElement>('#status');

let savedLinks: SavedLink[] = [];
let editingId: string | null = null;
let isBusy = false;

type ActionIcon = 'copy' | 'rename' | 'remove';

const actionIconPaths: Record<ActionIcon, string[]> = {
  copy: [
    'M8 8V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3',
    'M6 8h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z',
  ],
  rename: [
    'M12 20h9',
    'M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z',
  ],
  remove: [
    'M3 6h18',
    'M8 6V4h8v2',
    'M19 6l-1 14H6L5 6',
    'M10 11v5',
    'M14 11v5',
  ],
};

function createIconButton(label: string, icon: ActionIcon, isDangerous = false): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = isDangerous ? 'icon-button icon-button-danger' : 'icon-button';
  button.setAttribute('aria-label', label);
  button.title = label;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const pathData of actionIconPaths[icon]) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
  }

  button.append(svg);
  return button;
}

function showStatus(message: string, isError = false): void {
  status.textContent = message;
  status.classList.toggle('status-error', isError);
}

function setBusy(busy: boolean): void {
  isBusy = busy;
  form.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input').forEach((element) => {
    element.disabled = busy;
  });
  linkList.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input').forEach((element) => {
    element.disabled = busy;
  });
}

function renderLinks(): void {
  linkList.replaceChildren();
  linkCount.textContent = savedLinks.length === 1 ? '1 link' : `${savedLinks.length} links`;
  emptyState.hidden = savedLinks.length > 0;

  for (const link of savedLinks) {
    const item = document.createElement('li');
    item.className = 'link-item';

    if (editingId === link.id) {
      const editForm = document.createElement('form');
      editForm.className = 'edit-form';

      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.value = link.name;
      editInput.maxLength = 120;
      editInput.required = true;
      editInput.setAttribute('aria-label', `Rename ${link.name}`);

      const editActions = document.createElement('div');
      editActions.className = 'item-actions';

      const saveButton = document.createElement('button');
      saveButton.type = 'submit';
      saveButton.className = 'button button-small button-primary';
      saveButton.textContent = 'Save name';

      const cancelButton = document.createElement('button');
      cancelButton.type = 'button';
      cancelButton.className = 'button button-small button-secondary';
      cancelButton.textContent = 'Cancel';
      cancelButton.addEventListener('click', () => {
        editingId = null;
        showStatus('');
        renderLinks();
      });

      editActions.append(saveButton, cancelButton);
      editForm.append(editInput, editActions);
      editForm.addEventListener('submit', (event) => {
        event.preventDefault();
        void runAction(async () => {
          await renameSavedLink(link.id, editInput.value);
          editingId = null;
          await refreshLinks();
          showStatus('Link renamed.');
        });
      });
      item.append(editForm);
    } else {
      const linkContent = document.createElement('div');
      linkContent.className = 'link-content';

      const anchor = document.createElement('a');
      anchor.className = 'link-name';
      anchor.href = link.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = link.name;
      anchor.title = link.url;

      const url = document.createElement('p');
      url.className = 'link-url';
      url.textContent = link.url;

      linkContent.append(anchor, url);

      const actions = document.createElement('div');
      actions.className = 'item-actions';

      const copyButton = createIconButton(`Copy URL for ${link.name}`, 'copy');
      copyButton.addEventListener('click', () => {
        void runAction(async () => {
          await navigator.clipboard.writeText(link.url);
          showStatus(`Copied "${link.name}" URL to clipboard.`);
        });
      });

      const renameButton = createIconButton(`Rename ${link.name}`, 'rename');
      renameButton.addEventListener('click', () => {
        editingId = link.id;
        showStatus('');
        renderLinks();
        linkList.querySelector<HTMLInputElement>('.edit-form input')?.focus();
      });

      const removeButton = createIconButton(`Remove ${link.name}`, 'remove', true);
      removeButton.addEventListener('click', () => {
        void runAction(async () => {
          await removeSavedLink(link.id);
          await refreshLinks();
          showStatus('Link removed.');
        });
      });

      actions.append(copyButton, renameButton, removeButton);
      item.append(linkContent, actions);
    }

    linkList.append(item);
  }
}

async function refreshLinks(): Promise<void> {
  savedLinks = await getSavedLinks();
  renderLinks();
}

async function runAction(action: () => Promise<void>): Promise<void> {
  if (isBusy) return;
  setBusy(true);
  try {
    await action();
  } catch (error) {
    showStatus(error instanceof Error ? error.message : 'Something went wrong. Please try again.', true);
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  void runAction(async () => {
    const added = await addSavedLink(nameInput.value, urlInput.value);
    await refreshLinks();
    form.reset();
    nameInput.focus();
    showStatus(`Saved "${added.name}".`);
  });
});

currentTabButton.addEventListener('click', () => {
  void runAction(async () => {
    const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!activeTab?.url) {
      throw new Error('The current tab URL is not available.');
    }

    const url = validateLinkUrl(activeTab.url);
    nameInput.value = activeTab.title?.trim() || new URL(url).hostname;
    urlInput.value = url;
    nameInput.focus();
    showStatus('Review the name and URL, then add the link.');
  });
});

void refreshLinks().catch((error: unknown) => {
  showStatus(error instanceof Error ? error.message : 'Could not load saved links.', true);
});
