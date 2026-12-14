import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownUp,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import {
  EVENTS,
  EVENT_CATEGORIES,
  PERIODS,
  getFiguresForEvent,
  getPeriodById,
} from '../data';
import type { EventCategory, PeriodId } from '../types/history';
import { ArchivalImage } from '../components/ArchivalImage';
import { PeriodBadge } from '../components/PeriodBadge';

export function TimelinePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPeriod = (searchParams.get('period') as PeriodId | null) || 'all';

  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId | 'all'>(
    PERIODS.some((p) => p.id === initialPeriod) ? initialPeriod : 'all',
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

  const resetFilters = () => {
    handlePeriodChange('all');
    setSelectedCategory('all');
    setKeyword('');
  };

  const filteredEvents = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const list = EVENTS.filter((event) => {
      if (selectedPeriod !== 'all' && event.periodId !== selectedPeriod) {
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
  }, [selectedPeriod, selectedCategory, keyword, ascending]);

  const hasActiveFilter =
    selectedPeriod !== 'all' || selectedCategory !== 'all' || keyword.trim() !== '';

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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
              编年史志 · 1921 — 至今
            </p>
            <h1 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-4xl">
              中国共产党历史时间线
            </h1>
            <p className="mt-2 text-sm text-[#453E38]">
              按历史时期与主题维度脉络式浏览百年重大事件，点击条目可深入查阅背景、经过与历史影响。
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

        {/* 四大时期切换条（移动端横向滑动） */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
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
                <span className={`ml-1.5 text-[11px] ${active ? 'text-[#FAF7F2]/80' : 'text-[#7A7067]'}`}>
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
        {/* PC 端左侧快速锚点索引 */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4">
            <div className="border-b border-[#E5DAC9] pb-2.5 text-xs font-semibold tracking-wider text-[#8C1D18]">
              年代速览目录（{filteredEvents.length}）
            </div>
            <ul className="mt-3 space-y-1">
              {filteredEvents.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => jumpToEvent(event.id)}
                    className="group flex w-full items-baseline gap-2 rounded-xs px-2 py-1.5 text-left text-xs transition hover:bg-[#FAF7F2]"
                  >
                    <span className="w-10 shrink-0 font-serif-title font-semibold text-[#8C1D18]">
                      {event.year}
                    </span>
                    <span className="line-clamp-1 text-[#453E38] group-hover:text-[#1F1B18]">
                      {event.title}
                    </span>
                  </button>
                </li>
              ))}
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
                恢复全部历史事件
              </button>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-9">
              {/* 纵向史志金红时间轴线 */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-4 left-2 w-0.5 bg-gradient-to-b from-[#8C1D18] via-[#B08D57]/70 to-[#8C1D18]/40 sm:left-3"
              />

              <div className="space-y-6 sm:space-y-8">
                {filteredEvents.map((event, idx) => {
                  const prevEvent = idx > 0 ? filteredEvents[idx - 1] : undefined;
                  const showPeriodBanner =
                    !prevEvent || prevEvent.periodId !== event.periodId;
                  const period = getPeriodById(event.periodId);
                  const linkedFigures = getFiguresForEvent(event);

                  return (
                    <div key={event.id} id={`event-${event.id}`}>
                      {showPeriodBanner && period && (
                        <div className="relative mb-5 pt-1">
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

                      {/* 单个事件节点 */}
                      <article className="group relative rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4 shadow-2xs transition duration-300 hover:border-[#8C1D18]/45 hover:shadow-md sm:p-5">
                        {/* 轴心圆点 */}
                        <span
                          aria-hidden="true"
                          className="absolute top-6 -left-[21px] h-3 w-3 rounded-full border-2 border-[#FAF7F2] bg-[#8C1D18] ring-2 ring-[#8C1D18]/20 transition group-hover:scale-125 sm:-left-[29px]"
                        />

                        <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
                          {/* 配图 */}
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

                          {/* 文本信息 */}
                          <div className="flex flex-col sm:col-span-8">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-serif-title font-bold text-[#8C1D18]">
                                {event.dateDisplay}
                              </span>
                              <span className="text-[#D8BF93]">|</span>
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
