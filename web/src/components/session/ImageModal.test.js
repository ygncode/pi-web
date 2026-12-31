import { afterEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup } from '@testing-library/svelte';
import ImageModal from './ImageModal.svelte';

afterEach(cleanup);

// The component installs document-level delegated listeners, so the "zoomable"
// images live outside the component (as they do in the real transcript/composer).
function addImage(className, srcValue, altValue = '') {
  const img = document.createElement('img');
  img.className = className;
  img.src = srcValue;
  if (altValue) img.alt = altValue;
  document.body.appendChild(img);
  return img;
}

describe('ImageModal', () => {
  it('opens on a transcript image click and closes on overlay click', async () => {
    render(ImageModal);
    const trigger = addImage('message-image', 'data:image/png;base64,AAA', 'shot');
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-image');

    trigger.click();
    await tick();
    expect(modal.classList.contains('open')).toBe(true);
    expect(modalImg.getAttribute('src')).toBe('data:image/png;base64,AAA');
    expect(modalImg.alt).toBe('shot');

    modal.click(); // backdrop / overlay dismiss
    await tick();
    expect(modal.classList.contains('open')).toBe(false);
    expect(modalImg.hasAttribute('src')).toBe(false);

    trigger.remove();
  });

  it('opens for a composer image preview and closes on Escape', async () => {
    render(ImageModal);
    const trigger = addImage('pi-chat-attachment-preview', 'data:image/png;base64,BBB');
    const modal = document.getElementById('image-modal');

    trigger.click();
    await tick();
    expect(modal.classList.contains('open')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await tick();
    expect(modal.classList.contains('open')).toBe(false);

    trigger.remove();
  });

  describe('with several pictures', () => {
    const names = () => document.querySelector('.image-modal-name').textContent;
    const count = () => document.querySelector('.image-modal-count')?.textContent;
    const press = async (key) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      document.activeElement.dispatchEvent(event);
      await tick();
    };
    let holder;

    async function open(index) {
      render(ImageModal);
      holder = document.createElement('div');
      holder.innerHTML = ['a', 'b', 'c']
        .map(
          (name) =>
            `<button class="image-button" data-gallery="t"><img class="zoomable" data-name="${name}" src="data:image/png;base64,${name}"></button>`,
        )
        .join('');
      holder.insertAdjacentHTML(
        'beforeend',
        '<button class="image-button" data-gallery="other"><img class="zoomable" src="data:,x"></button>',
      );
      document.body.append(holder);
      const button = holder.children[index];
      button.focus();
      button.click();
      await tick();
    }
    afterEach(() => holder.remove());

    it('pages with buttons and arrow keys, around the ends', async () => {
      await open(1);
      expect([names(), count()]).toEqual(['b', '2 of 3']);
      await press('ArrowRight');
      expect([names(), count()]).toEqual(['c', '3 of 3']);
      await press('ArrowRight');
      expect(names()).toBe('a');
      await press('ArrowLeft');
      expect(names()).toBe('c');
      document.querySelector('.image-modal-previous').click();
      await tick();
      expect(names()).toBe('b');
      expect(document.getElementById('modal-image').getAttribute('src')).toContain('base64,b');
    });

    it('keeps the focus inside and gives it back to the picture seen last', async () => {
      const outside = vi.fn();
      document.addEventListener('keydown', outside);
      await open(0);
      expect(document.activeElement.getAttribute('aria-label')).toBe('Close');
      for (let i = 0; i < 4; i += 1) {
        await press('Tab');
        expect(document.activeElement.closest('#image-modal')).not.toBeNull();
      }
      await press('Escape');
      expect(document.getElementById('image-modal').classList.contains('open')).toBe(false);
      expect(document.activeElement).toBe(holder.children[0]);
      expect(outside).not.toHaveBeenCalled();
      document.removeEventListener('keydown', outside);
    });

    it('pages with a swipe, which does not close it', async () => {
      await open(0);
      const stage = document.querySelector('.image-modal-stage');
      const swipe = async (x, y = 0) => {
        const at = (type, clientX, clientY) => {
          const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
          Object.defineProperty(event, 'isPrimary', { value: true });
          stage.dispatchEvent(event);
        };
        at('pointerdown', 200, 200);
        at('pointerup', 200 + x, 200 + y);
        at('click', 200 + x, 200 + y);
        await tick();
      };
      await swipe(-90);
      expect(names()).toBe('b');
      await swipe(90);
      expect(names()).toBe('a');
      await swipe(60, 200);
      expect(document.getElementById('image-modal').classList.contains('open')).toBe(false);
    });
  });
});
