/**
 * Local, whole-app search (no AI, no network). Everything runs in the browser over the data
 * already loaded in memory.
 *
 * How matching works:
 * - The query is split into words; a record matches when EVERY word appears somewhere in it
 *   (title, notes, agenda, attendees, action items, emails, ...), in any order.
 * - "Quoted phrases" must appear exactly as typed.
 * - Case and accents are ignored ("cafe" finds "Café").
 * - Results are ranked: title matches first, then exact-phrase matches, then by date.
 */
import {
  Customer,
  EnergyTeamMember,
  ImprovementInitiative,
  InternalDirectoryContact,
  MeetingLog,
  PersonalGoal,
  ProgramElement,
  Project,
  Task,
} from '../types';

export type SearchKind = 'customer' | 'project' | 'task' | 'meeting' | 'milestone' | 'contact' | 'goal' | 'initiative';

export interface SearchResult {
  kind: SearchKind;
  id: string;
  title: string;
  /** Short context line such as the customer name and date */
  subtitle: string;
  /** Text around the first match outside the title, if any */
  snippet?: string;
  /** Customer to open, when the result belongs to one */
  customerId?: string;
  score: number;
}

export interface SearchData {
  customers: Customer[];
  projects: Project[];
  tasks: Task[];
  meetings: MeetingLog[];
  programElements: ProgramElement[];
  teamMembers: EnergyTeamMember[];
  internalDirectory: InternalDirectoryContact[];
  personalGoals: PersonalGoal[];
  improvementInitiatives: ImprovementInitiative[];
}

export function normalizeText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export interface ParsedQuery {
  terms: string[];
  phrases: string[];
}

export function parseQuery(raw: string): ParsedQuery {
  const phrases: string[] = [];
  const withoutPhrases = raw.replace(/"([^"]+)"/g, (_m, p: string) => {
    const n = normalizeText(p).trim();
    if (n) phrases.push(n);
    return ' ';
  });
  const terms = normalizeText(withoutPhrases)
    .split(/\s+/)
    .map(t => t.trim())
    .filter(Boolean);
  return { terms, phrases };
}

interface Field {
  text: string;
  weight: number;
}

function snippetAround(text: string, needle: string, radius = 60): string {
  const norm = normalizeText(text);
  const idx = norm.indexOf(needle);
  if (idx < 0) return '';
  const start = Math.max(0, idx - radius);
  const end = Math.min(text.length, idx + needle.length + radius);
  const clean = text.slice(start, end).replace(/\s+/g, ' ').trim();
  return `${start > 0 ? '…' : ''}${clean}${end < text.length ? '…' : ''}`;
}

/**
 * Scores one record. Returns null when the record doesn't match every word and phrase.
 */
function scoreRecord(
  title: string,
  fields: Field[],
  q: ParsedQuery
): { score: number; snippet?: string } | null {
  const all = [{ text: title, weight: 3 }, ...fields];
  const normalized = all.map(f => normalizeText(f.text));
  const haystack = normalized.join('\n');
  const needles = [...q.terms, ...q.phrases];
  if (needles.length === 0) return null;
  if (!needles.every(n => haystack.includes(n))) return null;

  let score = 0;
  for (const n of needles) {
    all.forEach((f, i) => {
      const t = normalized[i];
      if (!t.includes(n)) return;
      score += f.weight;
      if (i === 0 && t.startsWith(n)) score += 2;
    });
  }
  const fullPhrase = [q.phrases.join(' '), q.terms.join(' ')].join(' ').trim();
  if (fullPhrase && normalized[0].includes(fullPhrase)) score += 4;

  // Snippet: first non-title field containing the first needle that isn't in the title
  let snippet: string | undefined;
  for (const n of needles) {
    const i = normalized.findIndex((t, idx) => idx > 0 && t.includes(n));
    if (i > 0) {
      snippet = snippetAround(all[i].text, n);
      if (!normalized[0].includes(n)) break;
    }
  }
  return { score, snippet };
}

function dateBonus(dateStr?: string): number {
  const t = dateStr ? Date.parse(dateStr) : NaN;
  if (isNaN(t)) return 0;
  // Up to +1 for recent/upcoming items, never outweighing a title match.
  const days = Math.abs(Date.now() - t) / 86400000;
  return Math.max(0, 1 - days / 365);
}

export function searchAll(data: SearchData, rawQuery: string, limit = 60): SearchResult[] {
  const q = parseQuery(rawQuery);
  if (q.terms.length === 0 && q.phrases.length === 0) return [];
  const customerName = new Map(data.customers.map(c => [c.id, c.name]));
  const results: SearchResult[] = [];
  const push = (
    r: Omit<SearchResult, 'score' | 'snippet'>,
    fields: Field[],
    date?: string
  ) => {
    const m = scoreRecord(r.title, fields, q);
    if (m) results.push({ ...r, snippet: m.snippet, score: m.score + dateBonus(date) });
  };

  for (const c of data.customers) {
    push(
      {
        kind: 'customer',
        id: c.id,
        title: c.name,
        subtitle: `${c.program}${c.status === 'archived' ? ' · Archived' : ''} · ${c.siteAddress}`,
        customerId: c.id,
      },
      [
        { text: c.siteAddress, weight: 1 },
        { text: c.program, weight: 1 },
        { text: c.description, weight: 1 },
        { text: c.mvMethod, weight: 1 },
        { text: c.mvNotes || '', weight: 1 },
      ]
    );
  }
  for (const p of data.projects) {
    push(
      {
        kind: 'project',
        id: p.id,
        title: p.name,
        subtitle: `${customerName.get(p.customerId) || 'Project'} · ${p.status}`,
        customerId: p.customerId,
      },
      [
        { text: p.notes || '', weight: 1 },
        { text: p.owner, weight: 1 },
        { text: p.category.replace(/_/g, ' '), weight: 1 },
        { text: p.status, weight: 1 },
        { text: customerName.get(p.customerId) || '', weight: 0.5 },
      ],
      p.dueDate
    );
  }
  for (const t of data.tasks) {
    push(
      {
        kind: 'task',
        id: t.id,
        title: t.title,
        subtitle: `${customerName.get(t.customerId) || 'Task'} · due ${t.dueDate || 'no date'}${
          t.status === 'completed' ? ' · done' : ''
        }`,
        customerId: t.customerId,
      },
      [
        { text: t.notes || '', weight: 1 },
        { text: t.assignee, weight: 1 },
        { text: `${t.priority} ${t.status.replace(/_/g, ' ')}`, weight: 0.5 },
        { text: customerName.get(t.customerId) || '', weight: 0.5 },
      ],
      t.dueDate
    );
  }
  for (const m of data.meetings) {
    push(
      {
        kind: 'meeting',
        id: m.id,
        title: m.title,
        subtitle: `${customerName.get(m.customerId) || 'Meeting'} · ${m.date}`,
        customerId: m.customerId,
      },
      [
        { text: m.notes, weight: 1 },
        { text: m.agenda, weight: 1 },
        { text: (m.actionItems || []).join('\n'), weight: 1 },
        { text: (m.attendees || []).join(', '), weight: 1 },
        { text: m.type.replace(/_/g, ' '), weight: 0.5 },
        { text: customerName.get(m.customerId) || '', weight: 0.5 },
      ],
      m.date
    );
  }
  for (const e of data.programElements) {
    push(
      {
        kind: 'milestone',
        id: e.id,
        title: e.name,
        subtitle: `${customerName.get(e.customerId) || 'Milestone'} · ${e.dateOrRange}`,
        customerId: e.customerId,
      },
      [
        { text: e.notes || '', weight: 1 },
        { text: e.status.replace(/_/g, ' '), weight: 0.5 },
        { text: customerName.get(e.customerId) || '', weight: 0.5 },
      ],
      e.dateOrRange
    );
  }
  for (const m of data.teamMembers) {
    push(
      {
        kind: 'contact',
        id: m.id,
        title: m.name,
        subtitle: `${m.role} · ${customerName.get(m.customerId) || 'Energy team'}`,
        customerId: m.customerId,
      },
      [
        { text: m.role, weight: 1 },
        { text: m.email, weight: 1 },
        { text: m.phone, weight: 1 },
        { text: m.notes || '', weight: 1 },
        { text: customerName.get(m.customerId) || '', weight: 0.5 },
      ]
    );
  }
  for (const c of data.internalDirectory) {
    push(
      {
        kind: 'contact',
        id: c.id,
        title: c.name,
        subtitle: `${c.title || c.role} · ${c.organization || 'Internal directory'}`,
      },
      [
        { text: c.role, weight: 1 },
        { text: c.title || '', weight: 1 },
        { text: c.email, weight: 1 },
        { text: c.phone, weight: 1 },
        { text: c.organization || '', weight: 1 },
      ]
    );
  }
  for (const g of data.personalGoals) {
    push(
      {
        kind: 'goal',
        id: g.id,
        title: g.title,
        subtitle: `Personal goal · ${g.category}`,
      },
      [
        { text: g.description, weight: 1 },
        { text: g.category, weight: 0.5 },
        { text: g.tasks.map(t => `${t.title} ${t.notes || ''}`).join('\n'), weight: 1 },
        { text: g.resources.map(r => `${r.title} ${r.notes || ''}`).join('\n'), weight: 1 },
      ],
      g.targetDate
    );
  }
  for (const i of data.improvementInitiatives) {
    push(
      {
        kind: 'initiative',
        id: i.id,
        title: i.title,
        subtitle: `Improvement initiative · ${i.category}`,
      },
      [
        { text: i.description, weight: 1 },
        { text: i.category, weight: 0.5 },
        { text: i.committee.map(m => `${m.name} ${m.role || ''}`).join('\n'), weight: 1 },
        { text: i.steps.map(s => `${s.title} ${s.owner || ''} ${s.notes || ''}`).join('\n'), weight: 1 },
        { text: i.resources.map(r => `${r.title} ${r.notes || ''}`).join('\n'), weight: 1 },
      ],
      i.targetDate
    );
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Splits text into plain and matched parts so the UI can highlight matches safely. */
export function highlightParts(text: string, rawQuery: string): Array<{ text: string; match: boolean }> {
  const q = parseQuery(rawQuery);
  const needles = [...q.phrases, ...q.terms].filter(n => n.length > 0);
  if (!text || needles.length === 0) return [{ text, match: false }];
  const norm = normalizeText(text);
  // normalizeText keeps length for common Latin text, so indexes line up with the original.
  if (norm.length !== text.length) return [{ text, match: false }];
  const marks = new Array<boolean>(text.length).fill(false);
  for (const n of needles) {
    let from = 0;
    let idx: number;
    while ((idx = norm.indexOf(n, from)) >= 0) {
      for (let i = idx; i < idx + n.length; i++) marks[i] = true;
      from = idx + n.length;
    }
  }
  const parts: Array<{ text: string; match: boolean }> = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.match === marks[i]) last.text += text[i];
    else parts.push({ text: text[i], match: marks[i] });
  }
  return parts;
}
