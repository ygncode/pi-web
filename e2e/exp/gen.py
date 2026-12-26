"""gen.py BRANCH BASE FINAL REPS [specs...] > .github/workflows/ci.yml
A/B: one job, 2 workers. C/D: 8 shards x 4 workers. A, C = BASE; B, D = FINAL.
C and D of one repetition run together (16 jobs), one repetition after the other; then all A and B together."""
import json,sys
branch,base,final,reps,specs=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),' '.join(sys.argv[5:])
CHECKOUT='''      - uses: actions/checkout@v6
        with: { ref: "${{ matrix.sha }}" }
      - uses: actions/checkout@v6
        with: { path: measure }
'''
RUN='''      - name: Run
        shell: bash
        working-directory: e2e
        run: |
          mkdir -p ../out
          git rev-parse HEAD | tee ../out/commit.txt
          grep -m1 'model name' /proc/cpuinfo | tee ../out/cpumodel.txt
          ../measure/e2e/exp/cpu.sh > ../out/cpu.txt & sampler=$!
          code=0
          PROF_OUT=$PWD/../out/prof.json npx playwright test SPECS ARGS --reporter=$PWD/../measure/e2e/exp/rep.cjs,list > ../out/out.txt 2>&1 || code=$?
          kill $sampler
          tail -60 ../out/out.txt; exit $code
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with: { name: "NAME", path: out }
'''.replace('SPECS',specs)
def inc(rows): return '        include: '+json.dumps(rows)+'\n'
print(f'''name: Final E2E measurement
on:
  push:
    branches: ['{branch}']
permissions:
  contents: read
concurrency:
  group: ci-exp-${{{{ github.ref }}}}
  cancel-in-progress: true
jobs:
  build:
    name: build ${{{{ matrix.side }}}}
    runs-on: ubuntu-24.04
    strategy:
      matrix:
{inc([dict(side='C',sha=base),dict(side='D',sha=final)])}    steps:
{CHECKOUT}      - run: grep -m1 'model name' /proc/cpuinfo
      - uses: actions/setup-go@v6
        with: {{ go-version-file: go.mod }}
      - uses: actions/setup-node@v6
        with: {{ node-version: '20', cache: npm, cache-dependency-path: web/package-lock.json }}
      - run: make build
      - uses: actions/upload-artifact@v7
        with: {{ name: "binary-${{{{ matrix.side }}}}", path: pi-web, compression-level: 1 }}
''')
prev='build'
for r in range(1,reps+1):
    rows=[dict(side=s,sha=c,shard=i) for i in range(1,9) for s,c in(('C',base),('D',final))]
    print(f'''  cd{r}:
    name: ${{{{ matrix.side }}}} r{r} s${{{{ matrix.shard }}}}
    needs: [build, {prev}]
    if: ${{{{ !cancelled() && needs.build.result == 'success' }}}}
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    container:
      image: mcr.microsoft.com/playwright:v1.66.0-noble
      options: --ipc=host --init
    env:
      HOME: /root
    strategy:
      fail-fast: false
      matrix:
{inc(rows)}    steps:
{CHECKOUT}      - run: npm ci
        working-directory: e2e
      - uses: actions/download-artifact@v8
        with: {{ name: "binary-${{{{ matrix.side }}}}" }}
      - run: chmod +x pi-web
      - run: git config --global --add safe.directory "$PWD"
'''.replace('[build, build]','[build]')+RUN.replace('ARGS','--shard=${{ matrix.shard }}/8 --workers=4').replace('NAME','${{ matrix.side }}-r%d-s${{ matrix.shard }}'%r))
    prev=f'cd{r}'
rows=[dict(side=s,sha=c,rep=r) for r in range(1,reps+1) for s,c in(('A',base),('B',final))]
print(f'''  ab:
    name: ${{{{ matrix.side }}}} r${{{{ matrix.rep }}}}
    needs: [build, {prev}]
    if: ${{{{ !cancelled() && needs.build.result == 'success' }}}}
    runs-on: ubuntu-24.04
    timeout-minutes: 90
    strategy:
      fail-fast: false
      matrix:
{inc(rows)}    steps:
{CHECKOUT}      - uses: actions/setup-go@v6
        with: {{ go-version-file: go.mod }}
      - uses: actions/setup-node@v6
        with: {{ node-version: '20', cache: npm, cache-dependency-path: e2e/package-lock.json }}
      - run: npm ci
        working-directory: e2e
      - id: img
        run: echo "os=${{ImageOS:-unknown}}" >> "$GITHUB_OUTPUT"
      - uses: actions/cache/restore@v5
        with:
          path: ~/.cache/ms-playwright
          key: playwright-${{{{ runner.os }}}}-${{{{ steps.img.outputs.os }}}}-${{{{ hashFiles('e2e/package-lock.json') }}}}
      - run: npx playwright install --with-deps chromium firefox webkit
        working-directory: e2e
      - run: make build
'''+RUN.replace('ARGS','--workers=2').replace('NAME','${{ matrix.side }}-r${{ matrix.rep }}-s1'))
