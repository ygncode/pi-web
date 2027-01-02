// Lucide icons (https://lucide.dev — ISC license). pi-web renders icon data to
// an SVG *string* for Svelte markup ({@html icon(...)}).
// Live utility modules that need to swap an icon imperatively can use
// setIconElement(), which builds an SVG node and replaces children without
// string-based view rendering.
//
// Do not hand-draw custom SVG icons or use unicode glyphs for icons. Import the
// Lucide icon here and render it with icon(). See AGENTS.md.
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  AppWindow,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  Columns2,
  ClipboardPaste,
  Copy,
  CornerDownRight,
  Download,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  Eye,
  EyeOff,
  FileBraces,
  FileCode,
  FileDiff,
  FilePlus,
  FileText,
  Folder,
  FolderGit2,
  FolderOpen,
  Ghost,
  Image,
  Keyboard,
  GitFork,
  GripVertical,
  Hourglass,
  Layers,
  Link2,
  List,
  Laptop,
  ListTree,
  Loader,
  Maximize2,
  Minimize2,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Network,
  PanelLeft,
  PanelLeftClose,
  Paperclip,
  PartyPopper,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Rows2,
  Search,
  Send,
  Settings,
  Snowflake,
  Sparkles,
  Square,
  SquareTerminal,
  SquarePen,
  Sun,
  Tag,
  Terminal,
  TextQuote,
  Trash2,
  UnfoldVertical,
  UserRound,
  TreePine,
  TrendingUp,
  Wrench,
  X,
  WifiOff,
} from 'lucide';

// Lucide's default SVG presentation attributes (24x24 grid, 2px round strokes).
const DEFAULT_ATTRS = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};

const attrString = (attrs) =>
  Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${String(v)}"`)
    .join(' ');

/**
 * Render a Lucide icon node to an SVG markup string.
 * @param {Array<[string, Record<string, string|number>]>} node Lucide icon data.
 * @param {{ size?: number, class?: string, strokeWidth?: number|string }} [opts]
 * @returns {string}
 */
export function icon(node, { size = 16, class: className = '', strokeWidth } = {}) {
  const attrs = {
    ...DEFAULT_ATTRS,
    width: size,
    height: size,
    'aria-hidden': 'true',
  };
  if (strokeWidth != null) attrs['stroke-width'] = String(strokeWidth);
  if (className) attrs.class = className;
  const children = node.map(([tag, childAttrs]) => `<${tag} ${attrString(childAttrs)} />`).join('');
  return `<svg ${attrString(attrs)}>${children}</svg>`;
}

export function iconNode(
  node,
  { size = 16, class: className = '', strokeWidth, documentImpl = document } = {},
) {
  const svg = documentImpl.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const attrs = {
    ...DEFAULT_ATTRS,
    width: size,
    height: size,
    'aria-hidden': 'true',
  };
  if (strokeWidth != null) attrs['stroke-width'] = String(strokeWidth);
  if (className) attrs.class = className;
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, String(v));
  for (const [tag, childAttrs] of node) {
    const child = documentImpl.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(childAttrs || {})) child.setAttribute(k, String(v));
    svg.appendChild(child);
  }
  return svg;
}

export function setIconElement(el, node, opts = {}) {
  if (!el) return;
  el.replaceChildren(
    iconNode(node, { ...opts, documentImpl: opts.documentImpl || el.ownerDocument || document }),
  );
}

// Theme -> Lucide icon. Keep this in sync with the inlined theme-icon SVGs in
// the boot script (internal/ui/live_page.go), which paints the icon before the
// JS bundle loads — both must emit identical markup to avoid a swap on load.
// A user theme has no icon of its own and shows the custom one.
const THEME_ICONS = {
  dark: Moon,
  light: Sun,
  nord: Snowflake,
  dracula: Ghost,
  'christmas-2026': TreePine,
  '2027-new-year': PartyPopper,
  custom: Settings,
};

/** SVG markup string for a theme's indicator icon. */
export function themeIcon(theme, opts = {}) {
  return icon(THEME_ICONS[theme] || THEME_ICONS.custom, { size: 14, ...opts });
}

export function setThemeIconElement(el, theme, opts = {}) {
  setIconElement(el, THEME_ICONS[theme] || THEME_ICONS.custom, { size: 14, ...opts });
}

export {
  Archive,
  ArchiveRestore,
  ArrowDown,
  AppWindow,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  Columns2,
  ClipboardPaste,
  Copy,
  CornerDownRight,
  Download,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  Eye,
  EyeOff,
  FileBraces,
  FileCode,
  FileDiff,
  FilePlus,
  FileText,
  Folder,
  FolderGit2,
  FolderOpen,
  Ghost,
  Image,
  Keyboard,
  GitFork,
  GripVertical,
  Hourglass,
  Layers,
  Link2,
  List,
  Laptop,
  ListTree,
  Loader,
  Maximize2,
  Minimize2,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Network,
  PanelLeft,
  PanelLeftClose,
  Paperclip,
  PartyPopper,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Rows2,
  Search,
  Send,
  Settings,
  Snowflake,
  Sparkles,
  Square,
  SquareTerminal,
  SquarePen,
  Sun,
  Tag,
  Terminal,
  TextQuote,
  Trash2,
  TrendingUp,
  UnfoldVertical,
  UserRound,
  Wrench,
  X,
  WifiOff,
};
