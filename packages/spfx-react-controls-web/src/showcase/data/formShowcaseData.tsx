import React from 'react';
import { Avatar } from '@fluentui/react-components';
import {
  CodeRegular,
  PaintBrushRegular,
  ShieldCheckmarkRegular,
  LightbulbRegular,
} from '@fluentui/react-icons';
import type { IEvent, IItemPickerOption } from '@spteck/spfx-react-controls';

/*     CalendarControl sample events     */

export const generateSampleEvents = (): IEvent[] => {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();
  const d = today.getDate();

  return [
    {
      id: '1',
      title: 'Team Standup',
      start: new Date(y, m, d, 9, 0).toISOString(),
      end: new Date(y, m, d, 9, 30).toISOString(),
      category: 'Meeting',
      hexColor: '#6B3FA0',
    },
    {
      id: '2',
      title: 'Sprint Planning',
      start: new Date(y, m, d, 10, 0).toISOString(),
      end: new Date(y, m, d, 11, 30).toISOString(),
      category: 'Meeting',
      hexColor: '#00B4D8',
    },
    {
      id: '3',
      title: 'Design Review',
      start: new Date(y, m, d + 1, 14, 0).toISOString(),
      end: new Date(y, m, d + 1, 15, 0).toISOString(),
      category: 'Review',
      color: 'green' as any,
    },
    {
      id: '4',
      title: 'Company All-Hands',
      start: new Date(y, m, d + 2, 16, 0).toISOString(),
      end: new Date(y, m, d + 2, 17, 0).toISOString(),
      isFullDay: false,
      category: 'Event',
      color: 'red' as any,
    },
    {
      id: '5',
      title: 'Hackathon',
      start: new Date(y, m, d + 3).toISOString(),
      end: new Date(y, m, d + 4).toISOString(),
      isFullDay: true,
      category: 'Event',
      color: 'orange' as any,
    },
    {
      id: '6',
      title: '1:1 with Manager',
      start: new Date(y, m, d - 1, 11, 0).toISOString(),
      end: new Date(y, m, d - 1, 11, 30).toISOString(),
      category: 'Meeting',
      color: 'teal' as any,
    },
  ];
};

export const frameworkIcons: Record<string, React.ReactNode> = {
  react: <CodeRegular />,
  vue: <PaintBrushRegular />,
  angular: <ShieldCheckmarkRegular />,
  svelte: <LightbulbRegular />,
};

export const dropdownOptions = [
  { value: 'react', text: 'React' , icon: frameworkIcons['react']},
  { value: 'vue', text: 'Vue' , icon: frameworkIcons['vue']},
  { value: 'angular', text: 'Angular' , icon: frameworkIcons['angular']},
  { value: 'svelte', text: 'Svelte' , icon: frameworkIcons['svelte']},
];

export const viewOptions = [
  { key: 'grid', text: 'Grid View', selected: false },
  { key: 'list', text: 'List View', selected: false },
  { key: 'board', text: 'Board View', selected: false },
];

/*     ItemPicker sample data     */

export const ALL_PEOPLE: IItemPickerOption[] = [
  { value: '1', text: 'Adele Vance', secondaryText: 'adele@contoso.com', media: <Avatar name="Adele Vance" size={28} color="colorful" /> },
  { value: '2', text: 'Alex Wilber', secondaryText: 'alex@contoso.com', media: <Avatar name="Alex Wilber" size={28} color="colorful" /> },
  { value: '3', text: 'Allan Deyoung', secondaryText: 'allan@contoso.com', media: <Avatar name="Allan Deyoung" size={28} color="colorful" /> },
  { value: '4', text: 'Diego Siciliani', secondaryText: 'diego@contoso.com', media: <Avatar name="Diego Siciliani" size={28} color="colorful" /> },
  { value: '5', text: 'Emily Braun', secondaryText: 'emily@contoso.com', media: <Avatar name="Emily Braun" size={28} color="colorful" /> },
  { value: '6', text: 'Grady Archie', secondaryText: 'grady@contoso.com', media: <Avatar name="Grady Archie" size={28} color="colorful" /> },
  { value: '7', text: 'Henrietta Mueller', secondaryText: 'henrietta@contoso.com', media: <Avatar name="Henrietta Mueller" size={28} color="colorful" /> },
  { value: '8', text: 'Joao Mendes', secondaryText: 'joao@contoso.com', media: <Avatar name="Joao Mendes" size={28} color="colorful" /> },
  { value: '9', text: 'Lynne Robbins', secondaryText: 'lynne@contoso.com', media: <Avatar name="Lynne Robbins" size={28} color="colorful" /> },
  { value: '10', text: 'Megan Bowen', secondaryText: 'megan@contoso.com', media: <Avatar name="Megan Bowen" size={28} color="colorful" /> },
  { value: '11', text: 'Miriam Graham', secondaryText: 'miriam@contoso.com', media: <Avatar name="Miriam Graham" size={28} color="colorful" /> },
  { value: '12', text: 'Nestor Wilke', secondaryText: 'nestor@contoso.com', media: <Avatar name="Nestor Wilke" size={28} color="colorful" /> },
];

export const PAGE_SIZE = 6;

/*     ItemPicker tree sample data     */

export const TREE_OPTIONS: IItemPickerOption[] = [
  {
    value: 'engineering',
    text: 'Engineering',
    children: [
      {
        value: 'frontend',
        text: 'Frontend',
        children: [
          { value: 'react', text: 'React' },
          { value: 'vue', text: 'Vue' },
          { value: 'angular', text: 'Angular' },
        ],
      },
      {
        value: 'backend',
        text: 'Backend',
        children: [
          { value: 'dotnet', text: '.NET' },
          { value: 'node', text: 'Node.js' },
        ],
      },
      { value: 'qa', text: 'Quality Assurance' },
    ],
  },
  {
    value: 'design',
    text: 'Design',
    children: [
      { value: 'ux', text: 'UX Research' },
      { value: 'ui', text: 'UI Design' },
    ],
  },
  { value: 'operations', text: 'Operations' },
];
