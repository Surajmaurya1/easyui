// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "kanban-board",
  "name": "Kanban Board",
  "tagline": "Drag-and-drop columns with cards that make room",
  "description": "A drag-and-drop board of columns and cards. Lifted cards lean into the direction you throw them, the others spring aside to make room, and the card settles into its slot when you let go.",
  "category": "Motion",
  "badges": [
    "Drag & Drop",
    "Touch Friendly",
    "Keyboard Friendly",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/kanban-board",
  "installPromptHash": "3c01388430cfa757b94b0819fc6cf62ace43f655b476968faa4c32eb56cd3082",
  "features": [
    "Drag cards within and between columns with a live preview of where they will land",
    "Lifted card tilts with drag velocity, then springs into its slot on release",
    "Works with mouse, touch (long press, so scrolling still works), and keyboard",
    "Board and columns scroll on their own when you drag near an edge",
    "Optional work-in-progress limits that flag overfull columns",
    "Custom card content through renderCard, with your own card fields fully typed",
    "No drag-and-drop library needed"
  ],
  "props": [
    {
      "name": "columns",
      "type": "KanbanColumn[]",
      "default": "undefined",
      "description": "Columns with id, title, and optional color and limit"
    },
    {
      "name": "cards",
      "type": "KanbanCard[]",
      "default": "undefined",
      "description": "Controlled cards in display order; columnId places each one"
    },
    {
      "name": "defaultCards",
      "type": "KanbanCard[]",
      "default": "[]",
      "description": "Initial cards (uncontrolled)"
    },
    {
      "name": "onCardsChange",
      "type": "(cards: KanbanCard[]) => void",
      "default": "undefined",
      "description": "Called with the new card list after a move"
    },
    {
      "name": "onCardMove",
      "type": "(move: KanbanMove) => void",
      "default": "undefined",
      "description": "Called with cardId, from, to, and index; handy for saving a single move"
    },
    {
      "name": "onAddCard",
      "type": "(columnId: string) => void",
      "default": "undefined",
      "description": "Shows an add button in each column header"
    },
    {
      "name": "renderCard",
      "type": "(card: KanbanCard) => React.ReactNode",
      "default": "undefined",
      "description": "Replaces the card content"
    },
    {
      "name": "emptyText",
      "type": "string",
      "default": "'Drop cards here'",
      "description": "Shown in empty columns"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Additional class for the wrapper"
    },
    {
      "name": "columnClassName",
      "type": "string",
      "default": "undefined",
      "description": "Class for each column; sets its minimum width, e.g. min-w-72"
    },
    {
      "name": "aria-label",
      "type": "string",
      "default": "'Kanban board'",
      "description": "Accessible name for the board"
    }
  ],
  "accessibility": [
    "Every card is focusable: Space picks up and drops, arrow keys move, Escape cancels",
    "Pick up, position, drop, and cancel are announced through a status region",
    "Columns are labelled sections containing lists, so card counts are read out",
    "Respects prefers-reduced-motion by dropping the tilt, scale, and springs"
  ],
  "createdAt": "2026-12-22",
  "usageCode": "import * as React from \"react\";\nimport { KanbanBoard, type KanbanCard } from \"@/components/ui/kanban-board\";\n\nconst columns = [\n  { id: \"todo\", title: \"To do\", color: \"#a3a3a3\" },\n  { id: \"doing\", title: \"In progress\", color: \"#f59e0b\", limit: 3 },\n  { id: \"done\", title: \"Done\", color: \"#22c55e\" },\n];\n\nexport default function Example() {\n  const [cards, setCards] = React.useState<KanbanCard[]>([\n    { id: \"1\", columnId: \"todo\", title: \"Write release notes\", tags: [\"Docs\"] },\n    { id: \"2\", columnId: \"todo\", title: \"Audit color contrast\" },\n    { id: \"3\", columnId: \"doing\", title: \"Fix checkout redirect\", tags: [\"Bug\"] },\n  ]);\n\n  return <KanbanBoard columns={columns} cards={cards} onCardsChange={setCards} />;\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/KanbanBoard.tsx",
      "type": "registry:ui",
      "target": "components/ui/kanban-board.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    }
  ]
};

export default component;
