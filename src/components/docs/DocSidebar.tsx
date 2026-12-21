import React from 'react';
import {
  BookOpen,
  Terminal,
  Cpu,
  GitPullRequest,
  Search,
  type LucideIcon,
} from 'lucide-react';

export interface DocSidebarProps {
  activeTopic: string;
  onSelectTopic: (topicId: string) => void;
  isMobileDrawer?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface NavSection {
  group: string;
  items: NavItem[];
}

export const DocSidebar: React.FC<DocSidebarProps> = ({
  activeTopic,
  onSelectTopic,
  isMobileDrawer = false,
}) => {
  const docNavSections: NavSection[] = [
    {
      group: 'Getting Started',
      items: [
        { id: 'introduction', label: 'Introduction', icon: BookOpen },
        { id: 'quick-start', label: 'Quick Start', icon: Terminal },
      ],
    },
    {
      group: 'Architecture & Engine',
      items: [
        { id: 'architecture', label: 'Registry Architecture', icon: Cpu },
        { id: 'seo', label: 'Automated SEO System', icon: Search },
        { id: 'collaboration', label: 'Contributing Guide', icon: GitPullRequest },
      ],
    },
  ];

  return (
    <aside className="w-full lg:w-56 xl:w-60 shrink-0 flex flex-col select-none">
      {/* Eyebrow label — matches EasyUI mono uppercase rhythm */}
      <span className="text-[11px] font-mono text-text-subtle uppercase tracking-[0.16em] mb-5">
        Documentation
      </span>

      <nav
        aria-label={isMobileDrawer ? 'Mobile documentation navigation' : 'Documentation navigation'}
        className="space-y-7"
      >
        {docNavSections.map((section) => (
          <div key={section.group} className="space-y-2.5">
            <h2 className="text-[11px] font-mono text-text-subtle uppercase tracking-[0.14em]">
              {section.group}
            </h2>
            <ul className="border-s border-border space-y-0.5 list-none p-0 m-0">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTopic === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`/docs/${item.id}`}
                      onClick={(event) => {
                        if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                          event.preventDefault();
                          onSelectTopic(item.id);
                        }
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`-ms-px w-full flex items-center gap-2.5 ps-3 pe-2.5 py-1.5 rounded-e-md border-s-2 text-[13.5px] transition-colors text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-visible:ring-offset-1 focus-visible:ring-offset-background ${
                        isMobileDrawer ? 'min-h-11' : 'min-h-11 lg:min-h-9'
                      } ${
                        isActive
                          ? 'border-text-primary bg-[#F1F1F2]/80 dark:bg-[#18181B]/90 text-text-primary font-medium'
                          : 'border-transparent text-text-secondary hover:text-text-primary hover:border-border-hover hover:bg-surface-hover/50'
                      }`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isActive
                            ? 'text-text-primary'
                            : 'text-text-subtle group-hover:text-text-primary'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
};
