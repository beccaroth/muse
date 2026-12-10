import type { Project, Seed, Task } from '@/types';

/**
 * Sample data for /demo. Everything is fictional, written as the work of one invented
 * creator: an indie animator and illustrator who also tinkers with small apps, whose
 * work leans cozy and a little melancholy (weather, the sea, late nights).
 *
 * The set deliberately covers every status and priority, a custom project type
 * (Podcast), tasks due soon and overdue, and seeds ready to promote.
 */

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
  /** Days since the project was created. */
  age: number;
  /** [title, completed, due in N days from today] */
  tasks: [title: string, completed: boolean, due?: number][];
};

const PROJECTS: ProjectSeed[] = [
  {
    project_name: 'Lighthouse Keeper',
    icon: '🌊',
    status: 'In progress',
    priority: 'Now',
    project_types: ['Short Film'],
    description: 'A seven-minute animated short about a keeper so devoted to the lamp that she forgets the sea is there.',
    notes:
      '<h2>Logline</h2><p>A lighthouse keeper so devoted to the lamp that she stops noticing the ocean, until it comes knocking.</p>' +
      '<h2>Look</h2><ul><li><p>Limited palette: slate, cream, and one warm orange reserved for the lamp</p></li><li><p>Textured brush backgrounds, flat-shaded characters</p></li><li><p>The sea is never drawn in full until the final shot</p></li></ul>' +
      '<h2>Structure</h2><ol><li><p><strong>Routine</strong>: polishing, winding, logging ships that never come</p></li><li><p><strong>Storm</strong>: the lamp fails and she has to look outward</p></li><li><p><strong>Morning</strong>: she opens the window for the first time</p></li></ol>' +
      '<blockquote><p>Keep every shot in act two under four seconds. The storm should feel like being shaken awake.</p></blockquote>',
    progress: 45,
    start_date: day(-40),
    end_date: day(50),
    age: 40,
    tasks: [
      ['Finish animatic for act one', true],
      ['Record scratch narration', true],
      ['Color script for the storm sequence', false, -1],
      ['Rough animation: shots 12–18', false, 4],
      ['Clean up keeper model sheet', false, 9],
      ['Send cut to sound designer', false, 24],
    ],
  },
  {
    project_name: 'Night Market',
    icon: '🏮',
    status: 'In progress',
    priority: 'Now',
    project_types: ['Comic'],
    description: 'A 24-page comic about a market that unfolds out of puddles whenever it rains.',
    notes:
      '<h2>Issue one beats</h2><ol><li><p>Mira takes the long way home and gets caught in the rain</p></li><li><p>The stalls unfold out of the puddles, lantern by lantern</p></li><li><p>A moth merchant offers to trade a map for her umbrella</p></li><li><p>The rain stops. The market folds away with her inside it.</p></li></ol>' +
      '<h2>Stall ideas</h2><ul><li><p>Bottled thunder, sold by the clap</p></li><li><p>A tailor who hems shadows</p></li><li><p>Soup that tastes like the last good day you had</p></li></ul>',
    progress: 60,
    start_date: day(-35),
    end_date: day(30),
    age: 35,
    tasks: [
      ['Thumbnails for pages 1–24', true],
      ['Character turnarounds for Mira', true],
      ['Pencils for pages 1–12', true],
      ['Inks for pages 1–8', false, 2],
      ['Letter pages 1–4', false, 7],
      ['Cover sketch options', false, 14],
    ],
  },
  {
    project_name: 'Small Hours',
    icon: '🎙️',
    status: 'In progress',
    priority: 'Next',
    project_types: ['Podcast'],
    description: 'Short late-night stories, told over beds of found sound recorded around town.',
    notes:
      '<h2>Format</h2><p>Ten to fifteen minutes. One story, one location, recorded after midnight. No music, only the place itself.</p>' +
      '<h2>Episode list</h2><ul><li><p>01 · The laundromat that never closes</p></li><li><p>02 · Last bus out of the depot</p></li><li><p>03 · The pier in fog</p></li></ul>',
    progress: 25,
    start_date: day(-20),
    end_date: null,
    age: 20,
    tasks: [
      ['Record laundromat ambience', true],
      ['Write episode 01 script', false, 5],
      ['Pick a cover art direction', false],
      ['Ask the depot about recording access', false, 12],
    ],
  },
  {
    project_name: 'The Last Ferry',
    icon: '⛴️',
    status: 'Not started',
    priority: 'Next',
    project_types: ['Screenplay'],
    description: 'A feature-length mystery set on an overnight ferry with one missing passenger.',
    notes:
      '<p>Everyone boarded. The manifest says so. By morning one cabin is empty and no one remembers who was in it.</p>' +
      '<p>Tone: quiet, closed-room, more unease than thriller.</p>',
    progress: 0,
    start_date: day(14),
    end_date: null,
    age: 6,
    tasks: [
      ['Write a one-page treatment', false, 20],
      ['List the passengers and their secrets', false],
    ],
  },
  {
    project_name: 'Habit Garden',
    icon: '🌱',
    status: 'On hold',
    priority: 'Someday',
    project_types: ['App'],
    description: 'A tiny habit tracker where every streak grows a plant.',
    notes:
      '<p>Paused until Night Market ships.</p><h2>Where it stands</h2><ul><li><p>Growth curve picked: a sprout at day 1, bloom at day 30</p></li><li><p>Missed days wilt the plant instead of resetting it</p></li></ul>',
    progress: 30,
    start_date: day(-90),
    end_date: null,
    age: 90,
    tasks: [
      ['Pick a plant growth curve', true],
      ['Draw the five growth stages', true],
      ['Sketch onboarding screens', false],
    ],
  },
  {
    project_name: 'Paper Birds',
    icon: '🕊️',
    status: 'Done',
    priority: 'Someday',
    project_types: ['Animation'],
    description: 'A looping stop-motion piece made from folded receipts.',
    notes: '<p>Shipped! Posted the loop and a behind-the-scenes reel of the folding.</p>',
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
    description: 'Paintings swap frames at night. One gets stuck in the wrong one.',
    project_type: 'Short Film',
    status: 'active',
    date_added: day(-2),
  },
  {
    title: 'Owl post office',
    icon: '🦉',
    description: 'Picture book about an owl who delivers every letter to the wrong address, on purpose.',
    project_type: 'Other',
    status: 'active',
    date_added: day(-5),
  },
  {
    title: 'Recipe zine',
    icon: '🍜',
    description: "Grandma's index cards, illustrated, stains and all.",
    project_type: 'Comic',
    status: 'active',
    date_added: day(-9),
  },
  {
    title: 'Found VHS',
    icon: '📼',
    description: 'A short built entirely from a thrift-store tape labeled "summer, do not tape over."',
    project_type: 'Short Film',
    status: 'active',
    date_added: day(-16),
  },
  {
    title: 'Weather sounds app',
    icon: '🌧️',
    description: 'Mix rain, wind and distant trains. Could share sounds with Small Hours.',
    project_type: 'App',
    status: 'active',
    date_added: day(-23),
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

  const seeds: Seed[] = SEEDS.map((s) => {
    const added = new Date(`${s.date_added}T12:00:00`).toISOString();
    return { ...s, id: crypto.randomUUID(), created_at: added, updated_at: added };
  });

  return { projects, seeds, tasks };
}
