import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, MapPin, RotateCcw, Search } from 'lucide-react';
import {
  FIGURES,
  FIGURE_GROUPS,
  PERIODS,
  getEventsForFigure,
} from '../data';
import type { FigureGroup, PeriodId } from '../types/history';
import { PeriodBadge } from '../components/PeriodBadge';
import { resolveAssetPath } from '../utils/asset';

export function FiguresPage() {
  const [selectedGroup, setSelectedGroup] = useState<FigureGroup | 'all'>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId | 'all'>('all');
  const [keyword, setKeyword] = useState('');

  const filteredFigures = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return FIGURES.filter((fig) => {
      if (selectedGroup !== 'all' && fig.group !== selectedGroup) return false;
      if (selectedPeriod !== 'all' && !fig.periodIds.includes(selectedPeriod)) {
        return false;
      }
      if (q) {
        const text = [
          fig.name,
          fig.birthplace,
          fig.lifespan,
          fig.group,
          fig.titles.join(' '),
          fig.brief,
        ]
          .join(' ')
          .toLowerCase();
        return text.includes(q);
      }
      return true;
    });
  }, [selectedGroup, selectedPeriod, keyword]);

  const hasFilter =
    selectedGroup !== 'all' || selectedPeriod !== 'all' || keyword.trim() !== '';

  const resetFilters = () => {
    setSelectedGroup('all');
    setSelectedPeriod('all');
    setKeyword('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* 页头 */}
      <header className="border-b border-[#E5DAC9] pb-6">
        <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
          人物列传 · 风范长存
        </p>
        <h1 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-4xl">
          历史人物志
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#453E38]">
          走近中国共产党百年征程中的建党先驱、主要领导人、开国将帅与建设楷模，按人物脉络纵览生平大事与参与的重大历史事件。
        </p>

        {/* 分组筛选 */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedGroup('all')}
            className={`shrink-0 rounded-sm border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
              selectedGroup === 'all'
                ? 'border-[#8C1D18] bg-[#8C1D18] text-[#FAF7F2]'
                : 'border-[#E5DAC9] bg-[#FFFDF9] text-[#453E38] hover:border-[#8C1D18]/40'
            }`}
          >
            全部人物（{FIGURES.length}）
          </button>
          {FIGURE_GROUPS.map((group) => {
            const count = FIGURES.filter((f) => f.group === group).length;
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`shrink-0 rounded-sm border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'border-[#8C1D18] bg-[#8C1D18] text-[#FAF7F2]'
                    : 'border-[#E5DAC9] bg-[#FFFDF9] text-[#453E38] hover:border-[#8C1D18]/40'
                }`}
              >
                {group}（{count}）
              </button>
            );
          })}
        </div>

        {/* 时期筛选与姓名检索 */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="shrink-0 text-xs text-[#7A7067]">活跃时期：</span>
            <button
              type="button"
              onClick={() => setSelectedPeriod('all')}
              className={`shrink-0 rounded-xs px-2.5 py-1 text-xs transition ${
                selectedPeriod === 'all'
                  ? 'bg-[#B08D57]/20 font-semibold text-[#8C1D18]'
                  : 'text-[#453E38] hover:bg-[#F3ECE1]'
              }`}
            >
              不限
            </button>
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPeriod(p.id)}
                className={`shrink-0 rounded-xs px-2.5 py-1 text-xs transition ${
                  selectedPeriod === p.id
                    ? 'bg-[#B08D57]/20 font-semibold text-[#8C1D18]'
                    : 'text-[#453E38] hover:bg-[#F3ECE1]'
                }`}
              >
                {p.shortName}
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
                placeholder="搜索姓名、籍贯或头衔..."
                className="w-full rounded-sm border border-[#E5DAC9] bg-[#FFFDF9] py-1.5 pr-3 pl-8 text-xs text-[#1F1B18] placeholder:text-[#7A7067] focus:border-[#8C1D18] focus:outline-none"
              />
            </div>
            {hasFilter && (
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

      {/* 人物网格 */}
      {filteredFigures.length === 0 ? (
        <div className="mt-8 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] py-16 text-center">
          <p className="font-serif-title text-lg text-[#1F1B18]">
            未找到符合条件的历史人物
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-sm bg-[#8C1D18] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#6B1410]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            查看全部人物
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFigures.map((figure) => {
            const linkedEvents = getEventsForFigure(figure.id);
            return (
              <Link
                key={figure.id}
                to={`/figures/${figure.id}`}
                className="group flex flex-col overflow-hidden rounded-md border border-[#E5DAC9] bg-[#FFFDF9] transition duration-300 hover:-translate-y-0.5 hover:border-[#8C1D18]/45 hover:shadow-md"
              >
                <div className="flex gap-4 p-4 sm:p-5">
                  <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xs border border-[#E5DAC9] bg-[#EDE4D5]">
                    <img
                      src={resolveAssetPath(figure.portrait)}
                      alt={figure.name}
                      loading="lazy"
                      className="archival-photo h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-serif-title text-xl font-bold text-[#1F1B18] transition group-hover:text-[#8C1D18]">
                        {figure.name}
                      </h2>
                      <span className="shrink-0 text-xs text-[#7A7067]">
                        {figure.lifespan}
                      </span>
                    </div>

                    <span className="mt-1 inline-block rounded-xs bg-[#8C1D18]/10 px-2 py-0.5 text-[11px] font-medium text-[#8C1D18]">
                      {figure.group}
                    </span>

                    <div className="mt-2 flex items-center gap-1 text-xs text-[#7A7067]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#B08D57]" />
                      <span className="truncate">{figure.birthplace}</span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#453E38]">
                      {figure.titles[0]}
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between border-t border-[#E5DAC9]/70 bg-[#FAF7F2]/50 px-4 py-3.5 sm:px-5">
                  <p className="line-clamp-2 text-xs leading-6 text-[#453E38]">
                    {figure.brief}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {figure.periodIds.slice(0, 2).map((pid) => (
                        <PeriodBadge key={pid} periodId={pid} compact />
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8C1D18]">
                      <Calendar className="h-3.5 w-3.5 text-[#B08D57]" />
                      {linkedEvents.length} 件史事
                      <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
