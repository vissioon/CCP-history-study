import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, ChevronRight, History, MapPin, Users } from 'lucide-react';
import {
  EVENTS,
  FIGURES,
  MAJOR_EVENTS,
  MINOR_EVENTS,
  PERIODS,
  getEventsByPeriod,
  getEventsForFigure,
} from '../data';
import { ArchivalImage } from '../components/ArchivalImage';
import { PeriodBadge } from '../components/PeriodBadge';
import { resolveAssetPath } from '../utils/asset';

export function HomePage() {
  const featuredEvents = EVENTS.filter((e) => e.featured);
  const featuredFigures = FIGURES.filter((f) => f.featured);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* 史志首屏 Hero */}
      <section className="chronicle-frame relative overflow-hidden rounded-md bg-[#FFFDF9] px-6 py-10 sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#8C1D18]/[0.04] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#B08D57]/[0.07] blur-2xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2.5">
              <span className="seal-stamp rounded-xs px-2.5 py-0.5 text-xs font-semibold">
                1921 — 至今
              </span>
              <span className="text-xs tracking-widest text-[#7A7067]">
                以史为鉴 · 开创未来
              </span>
            </div>

            <h1 className="mt-5 font-serif-title text-3xl leading-snug font-bold tracking-wide text-[#1F1B18] sm:text-5xl sm:leading-tight">
              百年征程
              <span className="mt-1 block text-xl font-semibold text-[#8C1D18] sm:mt-2 sm:text-2xl">
                中国共产党历史学习志
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-[#453E38] sm:text-base">
              从嘉兴南湖的一叶红船，到领航中国行稳致远的巍巍巨轮。本站按四大历史时期系统梳理中国共产党百年奋斗的标志性事件与代表人物，完整呈现每个历史坐标的背景、经过、深远影响与人物脉络。
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/timeline"
                className="inline-flex items-center gap-2 rounded-sm bg-[#8C1D18] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] shadow-xs transition hover:bg-[#6B1410]"
              >
                <History className="h-4 w-4" />
                <span>浏览完整百年脉络</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/timeline?scope=major"
                className="inline-flex items-center gap-2 rounded-sm border border-[#8C1D18]/40 bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#8C1D18] transition hover:border-[#8C1D18] hover:bg-[#8C1D18]/5"
              >
                <span>仅看重大里程碑</span>
              </Link>
              <Link
                to="/figures"
                className="inline-flex items-center gap-2 rounded-sm border border-[#B08D57] bg-[#FAF7F2] px-4 py-2.5 text-sm font-medium text-[#1F1B18] transition hover:border-[#8C1D18] hover:text-[#8C1D18]"
              >
                <Users className="h-4 w-4 text-[#8C1D18]" />
                <span>历史人物志</span>
              </Link>
            </div>
          </div>

          {/* 史志典藏数据卡 */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            {[
              { value: `${PERIODS.length}`, unit: '卷', label: '权威历史分期' },
              {
                value: `${EVENTS.length}`,
                unit: '件',
                label: `${MAJOR_EVENTS.length}重大 · ${MINOR_EVENTS.length}衔接`,
              },
              { value: `${FIGURES.length}`, unit: '位', label: '代表历史人物' },
              { value: '100+', unit: '年', label: '砥砺奋斗征程' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-sm border border-[#E5DAC9] bg-[#FAF7F2]/90 px-4 py-4 text-center"
              >
                <div className="font-serif-title text-2xl font-bold text-[#8C1D18] sm:text-3xl">
                  {stat.value}
                  <span className="ml-0.5 text-xs font-normal text-[#7A7067]">
                    {stat.unit}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#453E38]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 四大历史时期卷册 */}
      <section className="mt-12 sm:mt-16">
        <div className="flex items-end justify-between gap-4 border-b border-[#E5DAC9] pb-4">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
              史志分卷
            </p>
            <h2 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-3xl">
              四大历史时期
            </h2>
          </div>
          <Link
            to="/timeline"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8C1D18] hover:underline sm:text-sm"
          >
            <span>查看完整时间轴</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {PERIODS.map((period) => {
            const periodEvents = getEventsByPeriod(period.id);
            const majorCount = periodEvents.filter((e) => e.significance === 'major').length;
            const minorCount = periodEvents.length - majorCount;
            return (
              <Link
                key={period.id}
                to={`/timeline?period=${period.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#8C1D18]/45 hover:shadow-md sm:p-6"
              >
                <div
                  className="absolute top-0 left-0 h-1 w-full"
                  style={{ backgroundColor: period.accentColor }}
                />

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-title text-xs font-semibold tracking-widest text-[#7A7067]">
                      {period.numeral} · {period.span}
                    </span>
                    <span
                      className="rounded-xs border px-2 py-0.5 font-serif-title text-xs font-semibold"
                      style={{
                        borderColor: `${period.accentColor}66`,
                        color: period.accentColor,
                        backgroundColor: `${period.accentColor}0A`,
                      }}
                    >
                      {period.sealText}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif-title text-lg font-bold text-[#1F1B18] transition group-hover:text-[#8C1D18] sm:text-xl">
                    {period.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium tracking-wider text-[#B08D57]">
                    {period.theme}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-[#453E38]">
                    {period.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E5DAC9]/70 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#7A7067]">
                    <BookOpen className="h-3.5 w-3.5 text-[#B08D57]" />
                    共 {periodEvents.length} 件（{majorCount} 重大 · {minorCount} 衔接）
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#8C1D18]">
                    进入本卷
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 精选标志性历史坐标 */}
      <section className="mt-14 sm:mt-16">
        <div className="flex items-end justify-between gap-4 border-b border-[#E5DAC9] pb-4">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
              里程碑导览
            </p>
            <h2 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-3xl">
              标志性历史坐标
            </h2>
          </div>
          <Link
            to="/timeline"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8C1D18] hover:underline sm:text-sm"
          >
            <span>全部 {EVENTS.length} 个事件</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredEvents.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="group flex flex-col overflow-hidden rounded-md border border-[#E5DAC9] bg-[#FFFDF9] transition duration-300 hover:-translate-y-0.5 hover:border-[#8C1D18]/45 hover:shadow-md"
            >
              <div className="relative">
                <ArchivalImage
                  src={event.image ?? ''}
                  alt={event.title}
                  aspectClass="aspect-[16/10]"
                />
                <span className="absolute top-3 left-3 rounded-xs bg-[#1F1B18]/82 px-2.5 py-1 font-serif-title text-xs font-bold tracking-wider text-[#FAF7F2] backdrop-blur-xs">
                  {event.year} 年
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <PeriodBadge periodId={event.periodId} compact />
                  <span className="text-[11px] text-[#7A7067]">{event.category}</span>
                </div>

                <h3 className="mt-2.5 font-serif-title text-lg font-bold leading-snug text-[#1F1B18] transition group-hover:text-[#8C1D18]">
                  {event.title}
                </h3>
                <p className="mt-2 line-clamp-3 flex-1 text-xs leading-6 text-[#453E38] sm:text-sm">
                  {event.summary}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#E5DAC9]/70 pt-3 text-xs text-[#7A7067]">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                    <span className="truncate">{event.location}</span>
                  </span>
                  <span className="ml-2 inline-flex shrink-0 items-center gap-0.5 font-medium text-[#8C1D18]">
                    详阅
                    <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 代表历史人物画廊 */}
      <section className="mt-14 sm:mt-16">
        <div className="flex items-end justify-between gap-4 border-b border-[#E5DAC9] pb-4">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#8C1D18]">
              人物长廊
            </p>
            <h2 className="mt-1 font-serif-title text-2xl font-bold text-[#1F1B18] sm:text-3xl">
              代表历史人物
            </h2>
          </div>
          <Link
            to="/figures"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8C1D18] hover:underline sm:text-sm"
          >
            <span>全部 {FIGURES.length} 位人物</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featuredFigures.map((figure) => {
            const linkedCount = getEventsForFigure(figure.id).length;
            return (
              <Link
                key={figure.id}
                to={`/figures/${figure.id}`}
                className="group flex flex-col overflow-hidden rounded-md border border-[#E5DAC9] bg-[#FFFDF9] transition duration-300 hover:-translate-y-0.5 hover:border-[#8C1D18]/45 hover:shadow-md"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EDE4D5]">
                  <img
                    src={resolveAssetPath(figure.portrait)}
                    alt={figure.name}
                    loading="lazy"
                    className="archival-photo h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F1B18]/80 via-[#1F1B18]/30 to-transparent px-3 pt-8 pb-2.5">
                    <span className="rounded-xs bg-[#8C1D18]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#FAF7F2]">
                      {figure.group}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif-title text-base font-bold text-[#1F1B18] transition group-hover:text-[#8C1D18] sm:text-lg">
                      {figure.name}
                    </h3>
                    <span className="text-[11px] text-[#7A7067]">{figure.lifespan}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#453E38]">
                    {figure.brief}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E5DAC9]/60 pt-2.5 text-[11px] text-[#7A7067]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#B08D57]" />
                      关联 {linkedCount} 件史事
                    </span>
                    <span className="font-medium text-[#8C1D18]">生平 →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
