import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home), title: 'David Roderiques' },
  { path: 'experience', loadComponent: () => import('./pages/experience/experience').then((m) => m.Experience), title: 'Experience · David Roderiques' },
  { path: 'projects', loadComponent: () => import('./pages/projects/projects').then((m) => m.Projects), title: 'Projects · David Roderiques' },
  { path: 'skills', loadComponent: () => import('./pages/skills/skills').then((m) => m.Skills), title: 'Skills and AI · David Roderiques' },
  { path: 'writing', loadComponent: () => import('./pages/writing/writing').then((m) => m.Writing), title: 'Writing · David Roderiques' },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact), title: 'Contact · David Roderiques' },
  { path: '**', redirectTo: '' },
];
