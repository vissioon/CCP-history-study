import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownUp,
  ChevronRight,
  Filter,
  GitCommitHorizontal,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  EVENTS,
  EVENT_CATEGORIES,
  MAJOR_EVENTS,
  MINOR_EVENTS,
  PERIODS,
  getFiguresForEvent,
  getPeriodById,
} from '../data';
import type { EventCategory, PeriodId } from '../types/history';
import { ArchivalImage } from '../components/ArchivalImage';
import { PeriodBadge } from '../components/PeriodBadge';

type SignificanceScope = 'all' | 'major' | 'minor';

export function TimelinePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPeriod = (searchParams.get('period') as PeriodId | null) || 'all';
  const initialScope = (searchParams.get('scope') as SignificanceScope | null) || 'all';

  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId | 'all'>(
    PERIODS.some((p) => p.id === initialPeriod) ? initialPeriod : 'all',
  );
  const [scope, setScope] = useState<SignificanceScope>(
    initialScope === 'major' || initialScope === 'minor' ? initialScope : 'all',
  );
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');
  const [keyword, setKeyword] = useState('');
  const [ascending, setAscending] = useState(true);

  const handlePeriodChange = (periodId: PeriodId | 'all') => {
    setSelectedPeriod(periodId);
    if (periodId === 'all') {
      searchParams.delete('period');
    } else {
      searchParams.set('period', periodId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleScopeChange = (nextScope: SignificanceScope) => {
    setScope(nextScope);
    if (nextScope === 'all') {
      searchParams.delete('scope');
    } else {
      searchParams.set('scope', nextScope);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const resetFilters = () => {
    setSelectedPeriod('all');
    setScope('all');
    setSelectedCategory('all');
    setKeyword('');
    searchParams.delete('period');
    searchParams.delete('scope');
    setSearchParams(searchParams, { replace: true });
  };

  // 用于统计当前所选时期下的事件数
  const periodScopedEvents = useMemo(
    () =>
      selectedPeriod === 'all'
        ? EVENTS
        : EVENTS.filter((e) => e.periodId === selectedPeriod),
    [selectedPeriod],
  );

  const scopeCounts = useMemo(() => {
    let major = 0;
    let minor = 0;
    for (const e of periodScopedEvents) {
      if (e.significance === 'major') major += 1;
      else minor += 1;
    }
    return { all: periodScopedEvents.length, major, minor };
  }, [periodScopedEvents]);

  const filteredEvents = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const list = periodScopedEvents.filter((event) => {
      if (scope !== 'all' && event.significance !== scope) {
        return false;
      }
      if (selectedCategory !== 'all' && event.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const text = [
          event.title,
          event.subtitle,
          event.dateDisplay,
          String(event.year),
          event.location,
          event.summary,
          event.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        return text.includes(q);
      }
      return true;
    });

    return ascending ? list : [...list].reverse();
  }, [periodScopedEvents, scope, selectedCategory, keyword, ascending]);

  const hasActiveFilter =
    selectedPeriod !== 'all' ||
    scope !== 'all' ||
    selectedCategory !== 'all' ||
    keyword.trim() !== '';

  const showMinorToggleOn = scope !== 'major';

  const jumpToEvent = (id: string) => {
    const el = document.getElementById(`event-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* 页头 */}
      <header className="border-b border-[#E5DAC9] pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
              编年史志 · 1921 — 至今
            </p>
            <h1 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-4xl">
              中国共产党历史时间线
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#453E38]">
              收录 {MAJOR_EVENTS.length} 件重大里程碑与 {MINOR_EVENTS.length} 件阶段衔接节点，完整串联每个历史时期的前因后果；可随时切换仅看重大事件或浏览完整编年脉络。
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAscending((v) => !v)}
            className="inline-flex items-center gap-2 rounded-sm border border-[#E5DAC9] bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#453E38] transition hover:border-[#8C1D18]/50 hover:text-[#8C1D18]"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#8C1D18]" />
            <span>{ascending ? '时间正序（1921 → 至今）' : '时间倒序（至今 → 1921）'}</span>
          </button>
        </div>

        {/* 重大事件 / 衔接小事件 分层控制栏（分段切换 + 开关） */}
        <div className="mt-5 flex flex-col gap-3 rounded-md border border-[#D8BF93]/65 bg-[#FFFDF9] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#453E38]">
              <Layers className="h-3.5 w-3.5 text-[#8C1D18]" />
              脉络层级：
            </span>

            <div
              role="group"
              aria-label="事件层级切换"
              className="inline-flex rounded-sm border border-[#E5DAC9] bg-[#FAF7F2] p-0.5"
            >
              {(
                [
                  { id: 'all', label: '完整脉络', count: scopeCounts.all },
                  { id: 'major', label: '重大里程碑', count: scopeCounts.major },
                  { id: 'minor', label: '阶段衔接', count: scopeCounts.minor },
                ] as const
              ).map((item) => {
                const active = scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleScopeChange(item.id)}
                    className={`rounded-xs px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
                      active
                        ? 'bg-[#8C1D18] text-[#FAF7F2] shadow-2xs'
                        : 'text-[#453E38] hover:text-[#8C1D18]'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`ml-1 text-[11px] ${
                        active ? 'text-[#FAF7F2]/85' : 'text-[#7A7067]'
                      }`}
                    >
                      ({item.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 便捷开关：显示/隐藏阶段衔接小事件 */}
          <button
            type="button"
            role="switch"
            aria-checked={showMinorToggleOn}
            onClick={() =>
              handleScopeChange(showMinorToggleOn ? 'major' : 'all')
            }
            className="inline-flex items-center justify-between gap-2.5 self-start rounded-sm border border-[#E5DAC9] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#453E38] transition hover:border-[#8C1D18]/40 sm:self-auto"
          >
            <span className="font-medium">显示阶段衔接小事件</span>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                showMinorToggleOn ? 'bg-[#8C1D18]' : 'bg-[#D5C9B8]'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FFFDF9] shadow-xs transition-transform ${
                  showMinorToggleOn ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        {/* 四大时期切换条（移动端横向滑动） */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handlePeriodChange('all')}
            className={`shrink-0 rounded-sm border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
              selectedPeriod === 'all'
                ? 'border-[#8C1D18] bg-[#8C1D18] text-[#FAF7F2]'
                : 'border-[#E5DAC9] bg-[#FFFDF9] text-[#453E38] hover:border-[#8C1D18]/40'
            }`}
          >
            全部时期（{EVENTS.length}）
          </button>

          {PERIODS.map((period) => {
            const count = EVENTS.filter((e) => e.periodId === period.id).length;
            const active = selectedPeriod === period.id;
            return (
              <button
                key={period.id}
                type="button"
                onClick={() => handlePeriodChange(period.id)}
                className={`shrink-0 rounded-sm border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'border-[#8C1D18] bg-[#8C1D18] text-[#FAF7F2]'
                    : 'border-[#E5DAC9] bg-[#FFFDF9] text-[#453E38] hover:border-[#8C1D18]/40'
                }`}
              >
                <span>{period.shortName}</span>
                <span
                  className={`ml-1.5 text-[11px] ${
                    active ? 'text-[#FAF7F2]/80' : 'text-[#7A7067]'
                  }`}
                >
                  {period.span.replace(/\s+/g, '')} · {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 分类与关键词筛选栏 */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[#7A7067]">
              <Filter className="h-3.5 w-3.5" />
              分类：
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 rounded-xs px-2.5 py-1 text-xs transition ${
                selectedCategory === 'all'
                  ? 'bg-[#B08D57]/20 font-semibold text-[#8C1D18]'
                  : 'text-[#453E38] hover:bg-[#F3ECE1]'
              }`}
            >
              全部
            </button>
            {EVENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-xs px-2.5 py-1 text-xs transition ${
                  selectedCategory === cat
                    ? 'bg-[#B08D57]/20 font-semibold text-[#8C1D18]'
                    : 'text-[#453E38] hover:bg-[#F3ECE1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7A7067]" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="筛选年代、地点或关键词..."
                className="w-full rounded-sm border border-[#E5DAC9] bg-[#FFFDF9] py-1.5 pr-3 pl-8 text-xs text-[#1F1B18] placeholder:text-[#7A7067] focus:border-[#8C1D18] focus:outline-none"
              />
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#E5DAC9] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#7A7067] hover:border-[#8C1D18]/40 hover:text-[#8C1D18]"
              >
                <RotateCcw className="h-3 w-3" />
                重置
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主体：PC 侧边年代快捷导航 + 纵轴时间线 */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* PC 端左侧快速锚点索引（区分重大里程碑与衔接节点视觉层次） */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4">
            <div className="flex items-center justify-between border-b border-[#E5DAC9] pb-2.5">
              <span className="text-xs font-semibold tracking-wider text-[#8C1D18]">
                年代速览目录（{filteredEvents.length}）
              </span>
              <span className="text-[10px] text-[#7A7067]">红标=重大</span>
            </div>
            <ul className="mt-3 space-y-0.5">
              {filteredEvents.map((event) => {
                const isMajor = event.significance === 'major';
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => jumpToEvent(event.id)}
                      className={`group flex w-full items-baseline gap-2 rounded-xs py-1.5 text-left text-xs transition hover:bg-[#FAF7F2] ${
                        isMajor ? 'px-2 font-medium' : 'pr-2 pl-4 text-[#7A7067]'
                      }`}
                    >
                      <span
                        className={`w-10 shrink-0 font-serif-title ${
                          isMajor
                            ? 'font-bold text-[#8C1D18]'
                            : 'font-normal text-[#B08D57]'
                        }`}
                      >
                        {event.year}
                      </span>
                      <span
                        className={`line-clamp-1 ${
                          isMajor
                            ? 'text-[#1F1B18] group-hover:text-[#8C1D18]'
                            : 'text-[#6A6058] group-hover:text-[#1F1B18]'
                        }`}
                      >
                        {event.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* 时间线主轴 */}
        <section className="min-w-0 lg:col-span-9">
          {filteredEvents.length === 0 ? (
            <div className="rounded-md border border-[#E5DAC9] bg-[#FFFDF9] py-16 text-center">
              <p className="font-serif-title text-lg text-[#1F1B18]">
                当前筛选条件下暂无匹配历史事件
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-sm bg-[#8C1D18] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#6B1410]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                恢复全部历史脉络
              </button>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-9">
              {/* 纵向史志金红时间轴线 */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-4 left-2 w-0.5 bg-gradient-to-b from-[#8C1D18] via-[#B08D57]/75 to-[#8C1D18]/40 sm:left-3"
              />

              <div className="space-y-4 sm:space-y-5">
                {filteredEvents.map((event, idx) => {
                  const prevEvent = idx > 0 ? filteredEvents[idx - 1] : undefined;
                  const showPeriodBanner =
                    !prevEvent || prevEvent.periodId !== event.periodId;
                  const period = getPeriodById(event.periodId);
                  const linkedFigures = getFiguresForEvent(event);
                  const isMajor = event.significance === 'major';

                  return (
                    <div key={event.id} id={`event-${event.id}`}>
                      {showPeriodBanner && period && (
                        <div className="relative mt-2 mb-5 pt-1">
                          <span
                            aria-hidden="true"
                            className="absolute top-3.5 -left-[22px] h-3.5 w-3.5 rounded-xs border-2 border-[#FAF7F2] sm:-left-[30px]"
                            style={{ backgroundColor: period.accentColor }}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#D8BF93]/60 bg-[#F3ECE1]/90 px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="font-serif-title text-xs font-bold"
                                style={{ color: period.accentColor }}
                              >
                                {period.numeral}
                              </span>
                              <h2 className="font-serif-title text-base font-bold text-[#1F1B18] sm:text-lg">
                                {period.name}
                              </h2>
                            </div>
                            <span className="text-xs font-medium text-[#7A7067]">
                              {period.span} · {period.theme}
                            </span>
                          </div>
                        </div>
                      )}

                      {isMajor ? (
                        /* ========== 重大里程碑事件（厚重图文大卡） ========== */
                        <article className="group relative my-2 rounded-md border border-[#D8BF93]/85 bg-[#FFFDF9] p-4 shadow-xs transition duration-300 hover:border-[#8C1D18]/55 hover:shadow-md sm:p-5">
                          {/* 朱砂红大轴心节点 */}
                          <span
                            aria-hidden="true"
                            className="absolute top-6 -left-[22px] h-3.5 w-3.5 rounded-full border-2 border-[#FAF7F2] bg-[#8C1D18] ring-3 ring-[#8C1D18]/20 transition group-hover:scale-125 sm:-left-[30px]"
                          />

                          <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
                            {event.image && (
                              <Link
                                to={`/events/${event.id}`}
                                className="block overflow-hidden rounded-xs sm:col-span-4"
                              >
                                <ArchivalImage
                                  src={event.image}
                                  alt={event.title}
                                  aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                                />
                              </Link>
                            )}

                            <div
                              className={`flex min-w-0 flex-col ${
                                event.image ? 'sm:col-span-8' : 'sm:col-span-12'
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="inline-flex items-center gap-1 rounded-xs bg-[#8C1D18] px-2 py-0.5 text-[11px] font-medium text-[#FAF7F2]">
                                  <Sparkles className="h-3 w-3" />
                                  重大里程碑
                                </span>
                                <span className="font-serif-title font-bold text-[#8C1D18]">
                                  {event.dateDisplay}
                                </span>
                                <PeriodBadge periodId={event.periodId} compact />
                                <span className="rounded-xs bg-[#F3ECE1] px-2 py-0.5 text-[11px] text-[#453E38]">
                                  {event.category}
                                </span>
                              </div>

                              <Link to={`/events/${event.id}`} className="mt-2 block">
                                <h3 className="font-serif-title text-lg font-bold text-[#1F1B18] transition group-hover:text-[#8C1D18] sm:text-xl">
                                  {event.title}
                                </h3>
                                <p className="mt-0.5 text-xs font-medium text-[#B08D57]">
                                  {event.subtitle}
                                </p>
                              </Link>

                              <p className="mt-2.5 line-clamp-3 text-sm leading-7 text-[#453E38]">
                                {event.summary}
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E5DAC9]/70 pt-3 text-xs">
                                <span className="inline-flex items-center gap-1 text-[#7A7067]">
                                  <MapPin className="h-3.5 w-3.5 text-[#B08D57]" />
                                  {event.location}
                                </span>

                                {linkedFigures.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Users className="h-3.5 w-3.5 text-[#B08D57]" />
                                    {linkedFigures.slice(0, 4).map(({ figure }) => (
                                      <Link
                                        key={figure.id}
                                        to={`/figures/${figure.id}`}
                                        className="rounded-xs border border-[#E5DAC9] bg-[#FAF7F2] px-1.5 py-0.5 text-[11px] text-[#453E38] transition hover:border-[#8C1D18] hover:text-[#8C1D18]"
                                      >
                                        {figure.name}
                                      </Link>
                                    ))}
                                    {linkedFigures.length > 4 && (
                                      <span className="text-[11px] text-[#7A7067]">
                                        等{linkedFigures.length}位
                                      </span>
                                    )}
                                  </div>
                                )}

                                <Link
                                  to={`/events/${event.id}`}
                                  className="ml-auto inline-flex items-center gap-0.5 font-medium text-[#8C1D18] hover:underline"
                                >
                                  阅读详情
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        </article>
                      ) : (
                        /* ========== 阶段衔接小事件（精致编年简卡） ========== */
                        <article className="group relative rounded-sm border border-dashed border-[#D8BF93]/85 border-l-3 border-l-[#B08D57] bg-[#FAF7F2]/90 px-4 py-3.5 transition duration-200 hover:border-solid hover:border-[#B08D57] hover:bg-[#FFFDF9] sm:px-5">
                          {/* 古暖金空心小节点 */}
                          <span
                            aria-hidden="true"
                            className="absolute top-5 -left-[20px] h-2.5 w-2.5 rounded-full border-2 border-[#B08D57] bg-[#FAF7F2] transition group-hover:scale-125 group-hover:bg-[#B08D57] sm:-left-[28px]"
                          />

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded-xs border border-[#B08D57]/45 bg-[#B08D57]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#8A6A36]">
                              <GitCommitHorizontal className="h-3 w-3" />
                              阶段衔接
                            </span>
                            <span className="font-serif-title font-semibold text-[#6B5A45]">
                              {event.dateDisplay}
                            </span>
                            <span className="rounded-xs bg-[#EDE4D5]/70 px-1.5 py-0.5 text-[11px] text-[#5D534A]">
                              {event.category}
                            </span>
                            <span className="hidden items-center gap-1 text-[11px] text-[#7A7067] sm:inline-flex">
                              <MapPin className="h-3 w-3 text-[#B08D57]" />
                              {event.location}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
                            <Link
                              to={`/events/${event.id}`}
                              className="font-serif-title text-base font-bold text-[#1F1B18] transition group-hover:text-[#8C1D18]"
                            >
                              {event.title}
                            </Link>
                            <span className="text-xs text-[#8A6A36]">
                              {event.subtitle}
                            </span>
                          </div>

                          <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[#453E38] sm:text-[13px]">
                            {event.summary}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                            {linkedFigures.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1">
                                <Users className="h-3 w-3 text-[#B08D57]" />
                                {linkedFigures.slice(0, 3).map(({ figure }) => (
                                  <Link
                                    key={figure.id}
                                    to={`/figures/${figure.id}`}
                                    className="rounded-xs border border-[#E5DAC9] bg-[#FFFDF9] px-1.5 py-0.5 text-[11px] text-[#453E38] transition hover:border-[#8C1D18] hover:text-[#8C1D18]"
                                  >
                                    {figure.name}
                                  </Link>
                                ))}
                                {linkedFigures.length > 3 && (
                                  <span className="text-[11px] text-[#7A7067]">
                                    等{linkedFigures.length}位
                                  </span>
                                )}
                              </div>
                            )}

                            <Link
                              to={`/events/${event.id}`}
                              className="ml-auto inline-flex items-center gap-0.5 text-xs font-medium text-[#8C1D18] hover:underline"
                            >
                              查看脉络详情
                              <ChevronRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </article>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
