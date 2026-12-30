import {
  Braces,
  CloudUpload,
  ListOrdered,
  ScrollText,
  Search,
  Users,
  Workflow,
} from 'lucide-react';
import type { NavigationSection } from './types';
import { FileUpload } from './pages/FileUpload';

export const sections: NavigationSection[] = [
  {
    title: 'Ingestion',
    items: [
      { path: '#/file-upload', label: 'File Upload', icon: CloudUpload, component: FileUpload },
      { path: '#/queue', label: 'Queue', icon: ListOrdered },
      { path: '#/workflows', label: 'Workflows', icon: Workflow },
    ],
  },
  {
    title: 'Data',
    items: [
      { path: '#/candidates', label: 'Candidates', icon: Users },
      { path: '#/search', label: 'Search', icon: Search },
    ],
  },
  {
    title: 'Diagnostics',
    items: [
      { path: '#/api-explorer', label: 'API Explorer', icon: Braces },
      { path: '#/logs', label: 'Logs', icon: ScrollText },
    ],
  },
];

const pages = sections.flatMap((section) => section.items);
export function currentPage() {
  return pages.find((page) => page.path === window.location.hash) ?? pages[0];
}
