export type PeriodId =
  | 'new-democracy'
  | 'socialist-construction'
  | 'reform-opening'
  | 'new-era';

export type EventCategory =
  | '重要会议'
  | '起义与战役'
  | '制度与政策'
  | '建设与科技'
  | '历史转折'
  | '外交与统一';

export type FigureGroup =
  | '建党先驱'
  | '主要领导人'
  | '开国将帅'
  | '建设楷模与科学家';

export type EventSignificance = 'major' | 'minor';

export interface HistoricalPeriod {
  id: PeriodId;
  order: number;
  numeral: string;
  name: string;
  shortName: string;
  span: string;
  startYear: number;
  endYear: number;
  theme: string;
  summary: string;
  accentColor: string;
  sealText: string;
}

export interface EventFigureLink {
  figureId: string;
  role: string;
}

export interface HistoricalQuote {
  text: string;
  source: string;
}

export interface HistoricalEvent {
  id: string;
  title: string;
  subtitle: string;
  dateDisplay: string;
  year: number;
  sortOrder: number;
  significance: EventSignificance;
  periodId: PeriodId;
  location: string;
  category: EventCategory;
  tags: string[];
  summary: string;
  background: string[];
  overview: string[];
  keyPoints: string[];
  impact: string[];
  quote?: HistoricalQuote;
  image?: string;
  imageCaption?: string;
  imageCredit?: string;
  relatedFigures: EventFigureLink[];
  featured?: boolean;
}

export interface LifeMilestone {
  year: string;
  title: string;
  description: string;
  eventId?: string;
}

export interface HistoricalFigure {
  id: string;
  name: string;
  lifespan: string;
  birthYear: number;
  deathYear?: number;
  birthplace: string;
  titles: string[];
  group: FigureGroup;
  periodIds: PeriodId[];
  brief: string;
  biography: string[];
  contributions: string[];
  portrait: string;
  portraitCaption: string;
  portraitCredit: string;
  lifeTimeline: LifeMilestone[];
  featured?: boolean;
}
