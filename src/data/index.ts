import { PERIODS } from './periods';
import { PERIOD_1_EVENTS } from './events/period1';
import { PERIOD_2_EVENTS } from './events/period2';
import { PERIOD_3_EVENTS } from './events/period3';
import { PERIOD_4_EVENTS } from './events/period4';
import { PERIOD_1_CONNECTORS } from './events/connectors1';
import { PERIOD_234_CONNECTORS } from './events/connectors234';
import { FIGURES } from './figures';
import type {
  EventCategory,
  FigureGroup,
  HistoricalEvent,
  HistoricalFigure,
  HistoricalPeriod,
  PeriodId,
} from '../types/history';

export { PERIODS, FIGURES };

export const EVENTS: HistoricalEvent[] = [
  ...PERIOD_1_EVENTS,
  ...PERIOD_2_EVENTS,
  ...PERIOD_3_EVENTS,
  ...PERIOD_4_EVENTS,
  ...PERIOD_1_CONNECTORS,
  ...PERIOD_234_CONNECTORS,
].sort((a, b) => a.sortOrder - b.sortOrder);

export const MAJOR_EVENTS: HistoricalEvent[] = EVENTS.filter(
  (e) => e.significance === 'major',
);

export const MINOR_EVENTS: HistoricalEvent[] = EVENTS.filter(
  (e) => e.significance === 'minor',
);

export const EVENT_CATEGORIES: EventCategory[] = [
  '重要会议',
  '起义与战役',
  '制度与政策',
  '建设与科技',
  '历史转折',
  '外交与统一',
];

export const FIGURE_GROUPS: FigureGroup[] = [
  '建党先驱',
  '主要领导人',
  '开国将帅',
  '建设楷模与科学家',
];

const periodMap = new Map<PeriodId, HistoricalPeriod>(
  PERIODS.map((p) => [p.id, p]),
);

const eventMap = new Map<string, HistoricalEvent>(
  EVENTS.map((e) => [e.id, e]),
);

const figureMap = new Map<string, HistoricalFigure>(
  FIGURES.map((f) => [f.id, f]),
);

export function getPeriodById(id: PeriodId): HistoricalPeriod | undefined {
  return periodMap.get(id);
}

export function getEventById(id: string): HistoricalEvent | undefined {
  return eventMap.get(id);
}

export function getEventSequenceIndex(eventId: string): number {
  return EVENTS.findIndex((e) => e.id === eventId) + 1;
}

export function getFigureById(id: string): HistoricalFigure | undefined {
  return figureMap.get(id);
}

export function getEventsByPeriod(periodId: PeriodId): HistoricalEvent[] {
  return EVENTS.filter((e) => e.periodId === periodId);
}

export function getAdjacentEvents(eventId: string): {
  prev?: HistoricalEvent;
  next?: HistoricalEvent;
} {
  const index = EVENTS.findIndex((e) => e.id === eventId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? EVENTS[index - 1] : undefined,
    next: index < EVENTS.length - 1 ? EVENTS[index + 1] : undefined,
  };
}

/**
 * 获取某位历史人物参与/关联的全部事件（按时间顺序），并附带在该事件中的角色描述。
 */
export function getEventsForFigure(figureId: string): Array<{
  event: HistoricalEvent;
  role: string;
}> {
  const results: Array<{ event: HistoricalEvent; role: string }> = [];
  for (const event of EVENTS) {
    const link = event.relatedFigures.find((rf) => rf.figureId === figureId);
    if (link) {
      results.push({ event, role: link.role });
    }
  }
  return results;
}

/**
 * 获取某事件关联的人物对象与角色列表
 */
export function getFiguresForEvent(event: HistoricalEvent): Array<{
  figure: HistoricalFigure;
  role: string;
}> {
  const results: Array<{ figure: HistoricalFigure; role: string }> = [];
  for (const link of event.relatedFigures) {
    const figure = figureMap.get(link.figureId);
    if (figure) {
      results.push({ figure, role: link.role });
    }
  }
  return results;
}

export interface SearchResult {
  events: HistoricalEvent[];
  figures: HistoricalFigure[];
}

export function searchHistory(rawQuery: string): SearchResult {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { events: [], figures: [] };
  }

  const terms = q.split(/\s+/).filter(Boolean);

  const events = EVENTS.filter((event) => {
    const period = periodMap.get(event.periodId);
    const haystack = [
      event.title,
      event.subtitle,
      event.dateDisplay,
      String(event.year),
      event.location,
      event.category,
      event.significance === 'major' ? '重大事件 里程碑' : '脉络衔接 阶段节点',
      period?.name ?? '',
      event.tags.join(' '),
      event.summary,
      event.background.join(' '),
      event.overview.join(' '),
      event.impact.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((t) => haystack.includes(t));
  });

  const figures = FIGURES.filter((figure) => {
    const haystack = [
      figure.name,
      figure.lifespan,
      figure.birthplace,
      figure.group,
      figure.titles.join(' '),
      figure.brief,
      figure.biography.join(' '),
      figure.contributions.join(' '),
      figure.lifeTimeline.map((m) => `${m.year} ${m.title} ${m.description}`).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((t) => haystack.includes(t));
  });

  return { events, figures };
}
