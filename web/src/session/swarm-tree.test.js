import { describe, expect, it } from 'vitest';
import { splitDone, swarmTree } from './swarm-tree.js';

const one = (id, startedBy, rest = {}) => ({ id, startedBy, state: 'idle', ...rest });
const shape = ({ session, state, started }) =>
  started.length ? [session.id, state, started.map(shape)] : [session.id, state];

describe('swarmTree', () => {
  it('keeps a session of another machine with the id of the lead apart from the lead', () => {
    const pirc = { machine: 'pirc', endKnown: true };
    const { lead, nodes } = swarmTree({
      sessions: [
        one('lead', '', { level: 0 }),
        one('here', 'lead', { level: 1 }),
        one('lead', 'lead', { level: 1, ...pirc }),
        one('helper', 'lead', { level: 2, ...pirc }),
      ],
    });
    expect(lead.session.machine).toBeUndefined();
    expect(shape(lead)).toEqual([
      'lead',
      'done',
      [
        ['here', 'done'],
        ['lead', 'done', [['helper', 'done']]],
      ],
    ]);
    expect(nodes).toHaveLength(4);
  });

  it('says how each session stands', () => {
    const { lead, nodes } = swarmTree({
      sessions: [
        one('lead'),
        one('working', 'lead', { state: 'running' }),
        one('held', 'lead', { state: 'held' }),
        one('asks', 'lead', { question: {} }),
        one('failed', 'lead', { ended: 'failed' }),
        one('cut', 'lead', { ended: 'cut_off' }),
        one('stopped', 'lead', { ended: 'stopped' }),
        one('done', 'lead'),
        one('waits', 'lead'),
        one('below', 'waits', { state: 'running' }),
      ],
    });
    expect(shape(lead)).toEqual([
      'lead',
      'waits',
      [
        ['working', 'working'],
        ['held', 'held'],
        ['asks', 'needs'],
        ['failed', 'failed'],
        ['cut', 'failed'],
        ['stopped', 'stopped'],
        ['done', 'done'],
        ['waits', 'waits', [['below', 'working']]],
      ],
    ]);
    expect(nodes).toHaveLength(10);
    expect(lead.asks).toBe(true);
    expect(splitDone(lead.started).done.map(({ session }) => session.id)).toEqual(['done']);
  });

  it('shows what a pause has stopped as paused', () => {
    const sessions = [one('lead'), one('a', 'lead', { ended: 'stopped' })];
    expect(swarmTree({ sessions, paused: true }).lead.started[0].state).toBe('paused');
  });

  it('leaves archived sessions out, not what they started', () => {
    const { lead } = swarmTree({
      sessions: [one('lead'), one('mid', 'lead', { state: 'archived' }), one('leaf', 'mid')],
    });
    expect(shape(lead)).toEqual(['lead', 'done', [['leaf', 'done']]]);
  });

  it('ends when sessions claim to have started each other', () => {
    const circle = [one('a', 'b'), one('b', 'a')];
    expect(swarmTree({ sessions: circle }).lead).toBeNull();
    expect(swarmTree({ sessions: [one('lead'), ...circle] }).nodes).toHaveLength(1);
    expect(swarmTree({})).toEqual({ lead: null, nodes: [] });
  });

  it('says how a run on another machine ended only when that is known', () => {
    const sessions = [
      one('lead'),
      one('there', 'lead', { machine: 'pirc' }),
      one('off', 'lead', { machine: 'pirc', state: 'offline' }),
      one('busy', 'lead', { machine: 'pirc', state: 'running' }),
      one('failed', 'lead', { machine: 'pirc', endKnown: true, ended: 'failed' }),
      one('done', 'lead', { machine: 'pirc', endKnown: true }),
    ];
    const { lead, nodes } = swarmTree({ sessions });
    const stateOf = (id) => nodes.find(({ session }) => session.id === id).state;
    const ids = ['there', 'off', 'busy', 'failed', 'done'];
    expect(ids.map(stateOf)).toEqual(['idle', 'offline', 'working', 'failed', 'done']);
    expect(splitDone(lead.started).done.map(({ session }) => session.id)).toEqual(['done']);
  });
});
