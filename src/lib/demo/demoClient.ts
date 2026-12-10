import { createDemoData, type DemoTables } from './demoData';

/**
 * Demo mode: visiting /demo runs the whole app against an in-memory copy of sample data
 * instead of Neon. Nothing is sent to the database or to Neon Auth, so visitors can edit
 * freely without an account and without touching the owner's data.
 *
 * The flag and the data live in sessionStorage: a refresh keeps the visitor's edits,
 * closing the tab discards them, and visiting /demo again starts from fresh sample data.
 */

const FLAG_KEY = 'museboard:demo';
const DATA_KEY = 'museboard:demo-data';
export const DEMO_PATH = '/demo';

/** Decide demo mode once, before the router reads the URL. */
export function detectDemoMode(): boolean {
  if (typeof window === 'undefined') return false;

  if (window.location.pathname === DEMO_PATH) {
    sessionStorage.setItem(FLAG_KEY, '1');
    sessionStorage.removeItem(DATA_KEY);
    window.history.replaceState(null, '', '/');
    return true;
  }

  return sessionStorage.getItem(FLAG_KEY) === '1';
}

/** Leave demo mode and reload so the real Neon client is created. */
export function exitDemo() {
  sessionStorage.removeItem(FLAG_KEY);
  sessionStorage.removeItem(DATA_KEY);
  window.location.replace('/login');
}

type Row = Record<string, unknown> & { id: string };
type TableName = keyof DemoTables;
type Result = { data: unknown; error: Error | null };

function load(): DemoTables {
  const raw = sessionStorage.getItem(DATA_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoTables;
    } catch {
      // Fall through to fresh data.
    }
  }
  const fresh = createDemoData();
  sessionStorage.setItem(DATA_KEY, JSON.stringify(fresh));
  return fresh;
}

let tables: DemoTables | null = null;
function getTables(): DemoTables {
  tables ??= load();
  return tables;
}
function save() {
  sessionStorage.setItem(DATA_KEY, JSON.stringify(getTables()));
}

const today = () => new Date().toISOString().slice(0, 10);

/** Column defaults from db/migrations/001_schema.sql. */
function withDefaults(table: TableName, values: Record<string, unknown>): Row {
  const now = new Date().toISOString();
  const base: Record<string, unknown> = { id: crypto.randomUUID(), created_at: now, updated_at: now };
  if (table === 'projects') {
    Object.assign(base, {
      status: 'Not started', priority: 'Someday', project_types: [], progress: 0,
      icon: null, description: null, notes: null, start_date: null, end_date: null,
    });
  } else if (table === 'seeds') {
    Object.assign(base, {
      status: 'active', date_added: today(), icon: null, description: null, project_type: null,
    });
  } else {
    Object.assign(base, { completed: false, sort_order: 0, due_date: null });
  }
  return { ...base, ...values } as Row;
}

function pick(row: Row, columns: string | undefined): Record<string, unknown> {
  if (!columns || columns.trim() === '*') return { ...row };
  const out: Record<string, unknown> = {};
  for (const col of columns.split(',').map((c) => c.trim())) out[col] = row[col];
  return out;
}

/**
 * Just enough of the PostgREST query builder for the calls the hooks make:
 * from(t).select/insert/update/delete, then eq, order, select, single, awaited.
 */
class DemoQuery implements PromiseLike<Result> {
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: Record<string, unknown> | Record<string, unknown>[] | null = null;
  private filters: [string, unknown][] = [];
  private orderBy: { column: string; ascending: boolean } | null = null;
  private returning = false;
  private columns: string | undefined;
  private singleRow = false;
  private table: TableName;

  constructor(table: string) {
    if (!['projects', 'seeds', 'tasks'].includes(table)) {
      throw new Error(`Demo mode has no table "${table}"`);
    }
    this.table = table as TableName;
  }

  select(columns?: string) {
    if (this.action === 'select') this.columns = columns;
    else {
      this.returning = true;
      this.columns = columns;
    }
    return this;
  }
  insert(values: Record<string, unknown> | Record<string, unknown>[]) {
    this.action = 'insert';
    this.payload = values;
    return this;
  }
  update(values: Record<string, unknown>) {
    this.action = 'update';
    this.payload = values;
    return this;
  }
  delete() {
    this.action = 'delete';
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push([column, value]);
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = { column, ascending: options?.ascending ?? true };
    return this;
  }
  single() {
    this.singleRow = true;
    return this;
  }

  private matches(row: Row) {
    return this.filters.every(([col, val]) => row[col] === val);
  }

  private run(): Result {
    const db = getTables();
    const rows = db[this.table] as unknown as Row[];
    let affected: Row[];

    switch (this.action) {
      case 'select':
        affected = rows.filter((r) => this.matches(r));
        break;
      case 'insert': {
        const list = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}];
        affected = list.map((values) => withDefaults(this.table, values));
        rows.push(...affected);
        save();
        break;
      }
      case 'update': {
        const now = new Date().toISOString();
        affected = [];
        for (const row of rows) {
          if (!this.matches(row)) continue;
          Object.assign(row, this.payload, { updated_at: now });
          affected.push(row);
        }
        save();
        break;
      }
      case 'delete': {
        affected = rows.filter((r) => this.matches(r));
        const gone = new Set(affected.map((r) => r.id));
        (db as unknown as Record<TableName, Row[]>)[this.table] = rows.filter((r) => !gone.has(r.id));
        // ON DELETE CASCADE from tasks.project_id
        if (this.table === 'projects') {
          db.tasks = db.tasks.filter((t) => !gone.has(t.project_id));
        }
        save();
        break;
      }
    }

    if (this.orderBy) {
      const { column, ascending } = this.orderBy;
      affected = [...affected].sort((a, b) => {
        const x = a[column] as string | number;
        const y = b[column] as string | number;
        if (x === y) return 0;
        return (x < y ? -1 : 1) * (ascending ? 1 : -1);
      });
    }

    if (this.action !== 'select' && !this.returning) {
      return { data: null, error: null };
    }

    const data = affected.map((r) => pick(r, this.columns));
    if (this.singleRow) {
      if (data.length !== 1) {
        return { data: null, error: new Error(`Expected one row, got ${data.length}`) };
      }
      return { data: data[0], error: null };
    }
    return { data, error: null };
  }

  then<T1 = Result, T2 = never>(
    onfulfilled?: ((value: Result) => T1 | PromiseLike<T1>) | null,
    onrejected?: ((reason: unknown) => T2 | PromiseLike<T2>) | null,
  ): PromiseLike<T1 | T2> {
    // Resolve on a later tick, like a network call, so optimistic updates render first.
    return new Promise<Result>((resolve) => setTimeout(() => resolve(this.run()), 80)).then(
      onfulfilled,
      onrejected,
    );
  }
}

const DEMO_USER = {
  id: '00000000-0000-4000-8000-000000000000',
  email: 'demo@museboard.local',
};

const demoSession = {
  access_token: 'demo',
  refresh_token: 'demo',
  token_type: 'bearer',
  expires_in: 60 * 60 * 24,
  expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
  user: DEMO_USER,
};

export function createDemoClient() {
  return {
    from: (table: string) => new DemoQuery(table),
    auth: {
      getSession: async () => ({ data: { session: demoSession }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signInWithPassword: async () => ({ data: { session: demoSession, user: DEMO_USER }, error: null }),
      signOut: async () => {
        exitDemo();
        return { error: null };
      },
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      getBetterAuthInstance: () => ({
        resetPassword: async () => ({ error: { message: 'Password reset is off in the demo' } }),
      }),
    },
  };
}
