// A conversation is one long chain, so a function that calls itself for every child
// overflows the stack in a long session. Everything here walks with a loop.

/** Every node from the roots down, a parent always before its children. */
function nodesFromRoots(roots) {
  const nodes = [];
  const stack = [...roots].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    nodes.push(node);
    for (let i = node.children.length - 1; i >= 0; i -= 1) stack.push(node.children[i]);
  }
  return nodes;
}

export function buildTree(entries = [], labelMap = new Map()) {
  const nodeMap = new Map();
  const roots = [];

  // Deduplicate by ID keeping the last occurrence (consistent with byId Map)
  const seenIds = new Set();
  const treeEntries = [];
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (!entry?.id) continue;
    if (seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    treeEntries.push(entry);
  }
  treeEntries.reverse();

  for (const entry of treeEntries) {
    nodeMap.set(entry.id, { entry, children: [], label: labelMap.get(entry.id) });
  }

  for (const entry of treeEntries) {
    const node = nodeMap.get(entry.id);
    if (entry.parentId === null || entry.parentId === undefined || entry.parentId === entry.id) {
      roots.push(node);
    } else {
      const parent = nodeMap.get(entry.parentId);
      if (parent) parent.children.push(node);
      else roots.push(node);
    }
  }

  for (const node of nodeMap.values()) {
    node.children.sort(
      (a, b) => new Date(a.entry.timestamp).getTime() - new Date(b.entry.timestamp).getTime(),
    );
  }
  return roots;
}

// A forked session that pi later resumed (and any plain resume) is written as
// several sequential conversation segments, each beginning with its own
// parentId:null root. getPath/buildTree would treat those roots as disconnected,
// so the content pane would render only the last segment while the earlier ones
// linger in the tree as separate roots. Re-link every conversation root after the
// first onto the previous segment's most recent entry so the whole conversation
// forms one chain. The session-header line ({type:'session'}) is metadata, not a
// conversation root, and is left untouched. Returns the input unchanged when there
// is nothing to stitch (the common single-segment case).
//
// `before` is the file's entries ahead of `entries` when `entries` is only a
// tail of the file (outline stubs carry the ids and parent links needed), so
// a tail is stitched exactly as it would be as part of the whole file.
export function stitchOrphanRoots(entries = [], before = []) {
  let result = entries;
  let prevLeafId = null;
  let seenRoot = false;
  const isConversation = (entry) => entry?.id && entry.type !== 'session' && entry.type !== 'label';
  const isRoot = (entry) =>
    entry.parentId === null || entry.parentId === undefined || entry.parentId === entry.id;
  // `before` must be strictly ahead of `entries`; an id in both would be linked
  // onto its own descendants. Relinking an id seen earlier (a duplicate) would
  // do the same, so it stays a root (buildTree keeps the last copy).
  const ids = new Set(entries.map((entry) => entry?.id).filter(Boolean));
  const seen = new Set();
  for (const entry of before) {
    if (!isConversation(entry) || ids.has(entry.id)) continue;
    if (isRoot(entry)) seenRoot = true;
    seen.add(entry.id);
    prevLeafId = entry.id;
  }
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!isConversation(entry)) continue;
    const root = isRoot(entry);
    if (root && seenRoot && prevLeafId && !seen.has(entry.id)) {
      if (result === entries) result = entries.slice();
      result[i] = { ...entry, parentId: prevLeafId };
    }
    if (root) seenRoot = true;
    seen.add(entry.id);
    prevLeafId = entry.id;
  }
  return result;
}

export function buildActivePathIds(targetId, byId = new Map()) {
  const ids = new Set();
  let current = byId.get(targetId);
  // A malformed file can hold a parent cycle; stop instead of spinning.
  while (current && !ids.has(current.id)) {
    ids.add(current.id);
    if (!current.parentId || current.parentId === current.id) break;
    current = byId.get(current.parentId);
  }
  return ids;
}

export function getPath(targetId, byId = new Map()) {
  const path = [];
  const visited = new Set();
  let current = byId.get(targetId);
  // A malformed file can hold a parent cycle; stop instead of spinning.
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    path.push(current);
    if (!current.parentId || current.parentId === current.id) break;
    current = byId.get(current.parentId);
  }
  return path.reverse();
}

export function buildTreeNodeMap(roots = []) {
  return new Map(nodesFromRoots(roots).map((node) => [node.entry.id, node]));
}

// Entries that annotate the tree instead of continuing the conversation.
// pi-web appends renames/auto-titles (session_info) and labels under the
// file's last entry while a pi worker keeps its own leaf, so the worker's next
// message becomes their sibling and they stay dead ends. They are never a
// destination for "newest leaf"; their children (if pi itself wrote them and
// moved its leaf onto them) still are.
export function isTreeMetadata(entry) {
  return entry?.type === 'label' || entry?.type === 'session_info';
}

export function findNewestLeaf(nodeId, rootsOrNodeMap = []) {
  const treeNodeMap =
    rootsOrNodeMap instanceof Map ? rootsOrNodeMap : buildTreeNodeMap(rootsOrNodeMap);
  const node = treeNodeMap.get(nodeId);
  if (!node) return nodeId;

  // Newest child first; a node itself only counts after everything below it.
  const stack = [{ node, unvisited: node.children.length }];
  while (stack.length > 0) {
    const top = stack.at(-1);
    if (top.unvisited > 0) {
      top.unvisited -= 1;
      const child = top.node.children[top.unvisited];
      stack.push({ node: child, unvisited: child.children.length });
    } else {
      if (!isTreeMetadata(top.node.entry)) return top.node.entry.id;
      stack.pop();
    }
  }
  return nodeId;
}

export function flattenTree(roots, activePathIds) {
  const result = [];
  const multipleRoots = roots.length > 1;
  const containsActive = new Map();

  for (const node of nodesFromRoots(roots).reverse()) {
    const isActive = activePathIds.has(node.entry.id);
    containsActive.set(node, isActive || node.children.some((child) => containsActive.get(child)));
  }

  const stack = [];
  const orderedRoots = [...roots].sort(
    (a, b) => Number(containsActive.get(b)) - Number(containsActive.get(a)),
  );
  for (let i = orderedRoots.length - 1; i >= 0; i -= 1) {
    const isLast = i === orderedRoots.length - 1;
    stack.push([
      orderedRoots[i],
      multipleRoots ? 1 : 0,
      multipleRoots,
      multipleRoots,
      isLast,
      [],
      multipleRoots,
    ]);
  }

  while (stack.length > 0) {
    const [node, indent, justBranched, showConnector, isLast, gutters, isVirtualRootChild] =
      stack.pop();
    result.push({
      node,
      indent,
      showConnector,
      isLast,
      gutters,
      isVirtualRootChild,
      multipleRoots,
    });

    const children = node.children;
    const multipleChildren = children.length > 1;
    const orderedChildren = [...children].sort(
      (a, b) => Number(containsActive.get(b)) - Number(containsActive.get(a)),
    );
    let childIndent;
    if (multipleChildren) childIndent = indent + 1;
    else if (justBranched && indent > 0) childIndent = indent + 1;
    else childIndent = indent;

    const connectorDisplayed = showConnector && !isVirtualRootChild;
    const currentDisplayIndent = multipleRoots ? Math.max(0, indent - 1) : indent;
    const connectorPosition = Math.max(0, currentDisplayIndent - 1);
    const childGutters = connectorDisplayed
      ? [...gutters, { position: connectorPosition, show: !isLast }]
      : gutters;

    for (let i = orderedChildren.length - 1; i >= 0; i -= 1) {
      const childIsLast = i === orderedChildren.length - 1;
      stack.push([
        orderedChildren[i],
        childIndent,
        multipleChildren,
        multipleChildren,
        childIsLast,
        childGutters,
        false,
      ]);
    }
  }

  return result;
}

export function buildTreePrefix(flatNode) {
  const { indent, showConnector, isLast, gutters, isVirtualRootChild, multipleRoots } = flatNode;
  const displayIndent = multipleRoots ? Math.max(0, indent - 1) : indent;
  const connector = showConnector && !isVirtualRootChild ? (isLast ? '└─ ' : '├─ ') : '';
  const connectorPosition = connector ? displayIndent - 1 : -1;
  const totalChars = displayIndent * 3;
  const prefixChars = [];
  for (let i = 0; i < totalChars; i += 1) {
    const level = Math.floor(i / 3);
    const posInLevel = i % 3;
    const gutter = gutters.find((g) => g.position === level);
    if (gutter) prefixChars.push(posInLevel === 0 ? (gutter.show ? '│' : ' ') : ' ');
    else if (connector && level === connectorPosition)
      prefixChars.push(posInLevel === 0 ? (isLast ? '└' : '├') : posInLevel === 1 ? '─' : ' ');
    else prefixChars.push(' ');
  }
  return prefixChars.join('');
}
