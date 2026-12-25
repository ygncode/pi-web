import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { Trash2 } from '../../shared/icons.js';
import RowMenu from './RowMenu.svelte';

const items = [{ key: 'delete', label: 'Delete…', icon: Trash2, onSelect: () => {} }];

async function openMenuInSidebar() {
  const sidebarList = document.createElement('div');
  const messagePane = document.createElement('main');
  document.body.append(sidebarList, messagePane);
  render(RowMenu, { target: sidebarList, props: { items, label: 'More actions' } });
  await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
  expect(screen.getByRole('menu')).toBeInTheDocument();
  return { sidebarList, messagePane };
}

describe('RowMenu', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('stays open when another pane scrolls', async () => {
    const { messagePane } = await openMenuInSidebar();
    await fireEvent.scroll(messagePane);
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('closes when the list holding its button scrolls', async () => {
    const { sidebarList } = await openMenuInSidebar();
    await fireEvent.scroll(sidebarList);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('closes when the page scrolls', async () => {
    await openMenuInSidebar();
    await fireEvent.scroll(document);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });
});
