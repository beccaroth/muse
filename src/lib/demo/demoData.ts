import type { Project, Seed, Task } from '@/types';

export interface DemoTables {
  projects: Project[];
  seeds: Seed[];
  tasks: Task[];
}

/** 'YYYY-MM-DD' for today plus `days`, in local time (DATE columns have no zone). */
function day(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function stamp(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString();
}

type ProjectSeed = Omit<Project, 'id' | 'created_at' | 'updated_at'> & {
  age: number;
  tasks: [title: string, completed: boolean, due?: number][];
};

const PROJECTS: ProjectSeed[] = [
  {
    project_name: 'Lighthouse Keeper',
    icon: '🌊',
    status: 'In progress',
    priority: 'Now',
    project_types: ['Short Film'],
    description: 'A seven-minute animated short about a keeper who forgets the sea is there.',
    notes:
      '<h2>Logline</h2><p>A lighthouse keeper so devoted to the lamp that she stops noticing the ocean, until it comes knocking.</p><h2>Look</h2><ul><li><p>Limited palette: slate, cream, one warm orange for the lamp</p></li><li><p>Textured brush backgrounds, flat-shaded characters</p></li></ul><blockquote><p>Keep every shot under four seconds in act two.</p></blockquote>',
    progress: 45,
    start_date: day(-40),
    end_date: day(50),
    age: 40,
    tasks: [
      ['Finish animatic for act one', true],
      ['Record scratch narration', true],
      ['Color script for the storm sequence', false, 3],
      ['Rough animation: shots 12–18', false, 10],
      ['Send cut to sound designer', false, 24],
    ],
  },
  {
    project_name: 'Night Market',
    icon: '🏮',
    status: 'In progress',
    priority: 'Next',
    project_types: ['Comic'],
    description: 'A 24-page comic set in a market that only appears when it rains.',
    notes:
      '<h2>Issue one beats</h2><ol><li><p>Mira gets lost on the way home</p></li><li><p>The stalls unfold out of puddles</p></li><li><p>She trades her umbrella for a map</p></li></ol>',
    progress: 20,
    start_date: day(-15),
    end_date: day(75),
    age: 15,
    tasks: [
      ['Thumbnails for pages 1–8', true],
      ['Character turnarounds for Mira', false, 6],
      ['Letter pages 1–4', false],
    ],
  },
  {
    project_name: 'Habit Garden',
    icon: '🌱',
    status: 'On hold',
    priority: 'Someday',
    project_types: ['App'],
    description: 'A tiny habit tracker where each streak grows a plant.',
    notes: '<p>Paused until the comic ships. Prototype lives in the sketchbook repo.</p>',
    progress: 30,
    start_date: day(-90),
    end_date: null,
    age: 90,
    tasks: [
      ['Pick a plant growth curve', true],
      ['Sketch onboarding screens', false],
    ],
  },
  {
    project_name: 'The Last Ferry',
    icon: '⛴️',
    status: 'Not started',
    priority: 'Next',
    project_types: ['Screenplay'],
    description: 'Feature-length mystery on an overnight ferry with one missing passenger.',
    notes: null,
    progress: 0,
    start_date: day(14),
    end_date: null,
    age: 5,
    tasks: [['Write a one-page treatment', false, 20]],
  },
  {
    project_name: 'Paper Birds',
    icon: '🕊️',
    status: 'Done',
    priority: 'Someday',
    project_types: ['Animation'],
    description: 'Looping stop-motion piece made from folded receipts.',
    notes: '<p>Shipped! Posted the loop and the behind-the-scenes reel.</p>',
    progress: 100,
    start_date: day(-120),
    end_date: day(-60),
    age: 120,
    tasks: [
      ['Fold 48 frames', true],
      ['Shoot on the lightbox', true],
      ['Export loop', true],
    ],
  },
];

const SEEDS: Omit<Seed, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    title: 'Museum after closing',
    icon: '🏛️',
    description: 'Paintings swap frames at night; one gets stuck in the wrong one.',
    project_type: 'Short Film',
    status: 'active',
    date_added: day(-2),
  },
  {
    title: 'Recipe zine',
    icon: '🍜',
    description: "Illustrated recipes from grandma's index cards.",
    project_type: 'Comic',
    status: 'active',
    date_added: day(-9),
  },
  {
    title: 'Ambient weather sounds app',
    icon: '🌧️',
    description: 'Mix rain, wind and distant trains. Maybe pairs with Habit Garden?',
    project_type: 'App',
    status: 'active',
    date_added: day(-21),
  },
];

export function createDemoData(): DemoTables {
  const projects: Project[] = [];
  const tasks: Task[] = [];

  for (const { age, tasks: taskList, ...fields } of PROJECTS) {
    const id = crypto.randomUUID();
    projects.push({ ...fields, id, created_at: stamp(age), updated_at: stamp(Math.min(age, 1)) });
    taskList.forEach(([title, completed, due], i) => {
      tasks.push({
        id: crypto.randomUUID(),
        project_id: id,
        title,
        completed,
        sort_order: i,
        due_date: due === undefined ? null : day(due),
        created_at: stamp(age),
        updated_at: stamp(age),
      });
    });
  }

  const seeds: Seed[] = SEEDS.map((s, i) => ({
    ...s,
    id: crypto.randomUUID(),
    created_at: stamp(i * 7 + 2),
    updated_at: stamp(i * 7 + 2),
  }));

  return { projects, seeds, tasks };
}
