import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

export type SandboxPage = {
  path: string;
  label: string;
  icon: LucideIcon;
  component?: ComponentType;
};
export type NavigationSection = { title: string; items: SandboxPage[] };
