// The invented projects. Files are what git has; the runs in runs.mjs change them.

export const TRAILS_TS = `import type { Trail } from './types'

export interface TrailFilter {
  region?: string
  dogsAllowed?: boolean
}

export function filterTrails(trails: Trail[], filter: TrailFilter): Trail[] {
  return trails.filter((trail) => {
    if (filter.region && trail.region !== filter.region) return false
    if (filter.dogsAllowed && !trail.dogsAllowed) return false
    return true
  })
}
`;

export const TRAIL_LIST_TSX = `import { useState } from 'react'
import { filterTrails, type TrailFilter } from './trails'
import type { Trail } from './types'

export function TrailList({ trails }: { trails: Trail[] }) {
  const [filter, setFilter] = useState<TrailFilter>({})

  return (
    <section>
      <RegionSelect value={filter.region} onChange={(region) => setFilter({ ...filter, region })} />
      <ul>
        {filterTrails(trails, filter).map((trail) => (
          <TrailCard key={trail.id} trail={trail} />
        ))}
      </ul>
    </section>
  )
}
`;

const TYPES_TS = `export interface Trail {
  id: string
  name: string
  region: string
  lengthKm: number
  climbM: number
  dogsAllowed: boolean
}
`;

export const PROJECTS = {
  studio: {
    'trail-map': {
      branch: 'trail-length-filter',
      files: {
        'README.md': '# trail-map\n\nHiking trails, on a map and in a list.\n',
        'package.json': '{\n  "name": "trail-map",\n  "version": "2.4.0"\n}\n',
        'src/types.ts': TYPES_TS,
        'src/trails.ts': TRAILS_TS,
        'src/TrailList.tsx': TRAIL_LIST_TSX,
        'src/map/tiles.ts': 'export const TILE_SIZE = 256\n',
        'src/map/markers.ts': 'export const MARKER_LIMIT = 200\n',
        'test/trails.test.ts': "import { filterTrails } from '../src/trails'\n",
      },
    },
    'recipe-box': {
      branch: 'main',
      files: { 'README.md': '# recipe-box\n', 'src/import.ts': 'export {}\n' },
    },
    assistant: {
      files: { 'AGENTS.md': '# My assistant\n\nYou are my assistant. Keep answers short.\n' },
    },
  },
  homelab: {
    'weather-station': {
      branch: 'main',
      files: { 'README.md': '# weather-station\n', 'station.py': 'INTERVAL_MINUTES = 10\n' },
    },
    backups: {
      branch: 'main',
      files: { 'backup.sh': '#!/bin/sh\nset -eu\n' },
    },
  },
};
