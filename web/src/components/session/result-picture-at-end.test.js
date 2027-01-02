import { afterEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import SessionContent from './SessionContent.svelte';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';
import { ActivityView } from '../../session/activity/activity-view.svelte.js';

afterEach(() => vi.unstubAllGlobals());

// It comes after the page. The group of files it belongs to is otherwise unchanged.
it('the picture of a result shows at the end of the turn once it has arrived', async () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  const text = (value) => ({ type: 'text', text: value });
  const omitted = { type: 'image', omitted: true, mimeType: 'image/png', width: 1, height: 1 };
  const call = { type: 'toolCall', id: 'c1', name: 'read', arguments: { path: 'dot.png' } };
  const message = (id, parentId, role, content, more) => ({
    type: 'message',
    id,
    parentId,
    message: { role, content, ...more },
  });
  const model = new SessionDataModel({
    header: {},
    leafId: 'answer',
    entries: [
      message('question', null, 'user', 'Look'),
      message('calls', 'question', 'assistant', [call]),
      message('result', 'calls', 'toolResult', [text('x'), omitted], { toolCallId: 'c1' }),
      message('answer', 'result', 'assistant', [text('Done.')]),
    ],
  });
  const { container } = render(SessionContent, {
    props: { model, activity: new ActivityView(model), sessionId: 's' },
  });
  const source = () => container.querySelector('.chat-picture img')?.src;
  await vi.waitFor(() => expect(source()).toMatch(/^data:image\/svg/));

  model.addImages('result', [text('x'), { type: 'image', mimeType: 'image/png', data: 'AAAA' }]);
  await vi.waitFor(() => expect(source()).toMatch(/^data:image\/png/));
});
