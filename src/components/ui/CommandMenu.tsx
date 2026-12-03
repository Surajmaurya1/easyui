'use client';

import React, { useState, useEffect, useMemo, useId } from 'react';
import { Search, Sparkles, Layout, BookOpen, Terminal, CornerDownLeft, Cpu, GitPullRequest } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { cn, copyToClipboard } from '../../lib/utils';
import { GITHUB_URL } from '../../lib/constants';
import { CATALOG_INDEX } from '../registry/catalog-index';
import { AccessibleDialog } from '../../lib/AccessibleDialog';

export interface CommandItem {
  id: string;
  title: string;
  category: 'Components' | 'Documentation' | 'Actions' | 'Navigation';
  icon: React.ReactNode;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectComponent?: (id: string) => void;
  onNavigateDocs?: (topicId?: string) => void;
}

export const CommandMenu: React.FC<CommandMenuProps> = ({
  isOpen,
  onClose,
  onSelectComponent,
  onNavigateDocs,
}) => {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commandItems: CommandItem[] = useMemo(() => {
    // Dynamic component entries derived from generated catalog
    const componentEntries: CommandItem[] = CATALOG_INDEX.map((comp) => ({
      id: comp.id,
      title: comp.name,
      category: 'Components',
      icon: comp.category === 'Motion' ? <Sparkles className="w-4 h-4 text-text-secondary" /> : <Layout className="w-4 h-4 text-text-secondary" />,
      shortcut: 'C',
      onSelect: () => {
        onSelectComponent?.(comp.id);
        onClose();
      },
    }));

    const docEntries: CommandItem[] = [
      {
        id: 'doc-intro',
        title: 'Docs: Introduction & Vision',
        category: 'Documentation',
        icon: <BookOpen className="w-4 h-4 text-[#ECECEC]" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('introduction');
          onClose();
        },
      },
      {
        id: 'doc-quickstart',
        title: 'Docs: Quick Start & shadcn CLI',
        category: 'Documentation',
        icon: <Terminal className="w-4 h-4 text-[#ECECEC]" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('quick-start');
          onClose();
        },
      },
      {
        id: 'doc-architecture',
        title: 'Docs: Automatic Structure & Registry Engine',
        category: 'Documentation',
        icon: <Cpu className="w-4 h-4 text-[#ECECEC]" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('architecture');
          onClose();
        },
      },
      {
        id: 'doc-collaboration',
        title: 'Docs: How to Collaborate & Add Components',
        category: 'Documentation',
        icon: <GitPullRequest className="w-4 h-4 text-[#ECECEC]" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('collaboration');
          onClose();
        },
      },
    ];

    const actionEntries: CommandItem[] = [
      {
        id: 'cli-add',
        title: 'Copy CLI Add Command',
        category: 'Actions',
        icon: <Terminal className="w-4 h-4 text-text-secondary" />,
        shortcut: '⌘C',
        onSelect: () => {
          copyToClipboard('npx shadcn@latest add Surajmaurya1/easyui/magnetic-button');
          onClose();
        },
      },
      {
        id: 'github-repo',
        title: 'View GitHub Repository',
        category: 'Navigation',
        icon: <GithubIcon className="w-4 h-4 text-text-secondary" />,
        shortcut: 'G',
        onSelect: () => {
          window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];

    return [...componentEntries, ...docEntries, ...actionEntries];
  }, [onSelectComponent, onNavigateDocs, onClose]);

  const filteredItems = useMemo(() => {
    return commandItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );
  }, [commandItems, query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
        e.preventDefault();
        filteredItems[selectedIndex].onSelect();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  return (
    <AccessibleDialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && onClose()} label="Command palette" popupId={`command-menu-${uid}`} positionClassName="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 sm:px-6" backdropClassName="bg-black/60 backdrop-blur-sm" className="w-full max-w-xl rounded-xl border border-border bg-surface-raised shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden">
            {/* Search Input Bar */}
            <div className="flex items-center px-4 py-3 border-b border-border">
              <Search className="w-4 h-4 text-text-subtle mr-2.5 shrink-0" />
              <input
                autoFocus
                type="text"
                role="combobox"
                aria-label="Search commands"
                aria-autocomplete="list"
                aria-expanded={isOpen}
                aria-controls={`command-list-${uid}`}
                aria-activedescendant={filteredItems[selectedIndex] ? `command-option-${uid}-${filteredItems[selectedIndex].id}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Type a command or search components, docs..."
                className="w-full bg-transparent text-[16px] text-text-primary placeholder-[#6B6B6B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)]"
              />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border text-text-subtle">
                ESC
              </span>
            </div>

            {/* Results List */}
            <div id={`command-list-${uid}`} className="max-h-80 overflow-y-auto p-1.5" role="listbox" aria-label="Command results">
              {filteredItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-text-subtle">
                  No commands or documentation matching "{query}"
                </div>
              ) : (
                <div className="space-y-0.5">
                  {filteredItems.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        id={`command-option-${uid}-${item.id}`}
                        onClick={item.onSelect}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        role="option"
                        tabIndex={-1}
                        aria-selected={isSelected}
                        className={cn(
                          'flex w-full items-center justify-between px-3 py-2 rounded-md text-xs transition-colors text-left',
                          isSelected
                            ? 'bg-surface-hover text-text-primary'
                            : 'text-text-secondary hover:bg-surface'
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          {item.icon}
                          <span className="font-normal">{item.title}</span>
                          <span className="text-[10px] text-text-subtle ml-1">
                            {item.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {isSelected && (
                            <CornerDownLeft className="w-3 h-3 text-white" />
                          )}
                          {item.shortcut && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-raised border border-border text-[#606060]">
                              {item.shortcut}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer status */}
            <div className="flex items-center justify-between px-4 py-2 bg-surface-raised border-t border-border text-[11px] text-text-subtle">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="font-mono bg-surface border border-border px-1 rounded text-[10px] text-text-secondary">↑↓</span> navigate
                </span>
                <span className="flex items-center gap-1">
                  <span className="font-mono bg-surface border border-border px-1 rounded text-[10px] text-text-secondary">↵</span> select
                </span>
              </div>
              <span className="text-text-subtle">EasyUI</span>
            </div>
    </AccessibleDialog>
  );
};
