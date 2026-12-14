import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  GitCommitHorizontal,
  MapPin,
  Quote,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import {
  EVENTS,
  getAdjacentEvents,
  getEventById,
  getEventSequenceIndex,
  getFiguresForEvent,
  getPeriodById,
} from '../data';
import { ArchivalImage } from '../components/ArchivalImage';
import { PeriodBadge } from '../components/PeriodBadge';
import { resolveAssetPath } from '../utils/asset';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const event = id ? getEventById(id) : undefined;

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="font-serif-title text-2xl font-bold text-[#1F1B18]">
          未找到该历史事件档案
        </p>
        <p className="mt-2 text-sm text-[#7A7067]">
          可能链接有误，或该条目尚未收录。
        </p>
        <Link
          to="/timeline"
          className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#8C1D18] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#6B1410]"
        >
          <ArrowLeft className="h-4 w-4" />
          返回历史时间线
        </Link>
      </div>
    );
  }

  const period = getPeriodById(event.periodId);
  const linkedFigures = getFiguresForEvent(event);
  const { prev, next } = getAdjacentEvents(event.id);
  const seqIndex = getEventSequenceIndex(event.id);
  const isMajor = event.significance === 'major';

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* 面包屑 */}
      <nav
        aria-label="面包屑导航"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A7067]"
      >
        <Link to="/" className="hover:text-[#8C1D18]">
          史志总览
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/timeline" className="hover:text-[#8C1D18]">
          历史时间线
        </Link>
        {period && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to={`/timeline?period=${period.id}`}
              className="hover:text-[#8C1D18]"
            >
              {period.shortName}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#1F1B18]">{event.title}</span>
      </nav>

      {/* 事件档案头部 */}
      <header className="mt-5 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          {isMajor ? (
            <span className="inline-flex items-center gap-1 rounded-xs bg-[#8C1D18] px-2 py-0.5 text-xs font-medium text-[#FAF7F2]">
              <Sparkles className="h-3 w-3" />
              重大里程碑
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-xs border border-[#B08D57]/50 bg-[#B08D57]/12 px-2 py-0.5 text-xs font-medium text-[#8A6A36]">
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              阶段衔接节点
            </span>
          )}
          <PeriodBadge periodId={event.periodId} />
          <span className="rounded-xs bg-[#F3ECE1] px-2.5 py-0.5 text-xs font-medium text-[#453E38]">
            {event.category}
          </span>
          <span className="ml-auto font-serif-title text-xs text-[#7A7067]">
            编年序号 {String(seqIndex).padStart(2, '0')} / {EVENTS.length}
          </span>
        </div>

        <h1 className="mt-4 font-serif-title text-2xl font-bold leading-snug text-[#1F1B18] sm:text-4xl">
          {event.title}
        </h1>
        <p className="mt-1.5 font-serif-title text-base font-medium text-[#8C1D18] sm:text-lg">
          {event.subtitle}
        </p>

        {/* 元数据栏 */}
        <div className="mt-5 grid gap-3 border-y border-[#E5DAC9] py-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-start gap-2 text-[#453E38]">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D18]" />
            <div>
              <span className="text-[#7A7067]">发生时间：</span>
              <span className="font-medium text-[#1F1B18]">{event.dateDisplay}</span>
            </div>
          </div>
          <div className="flex items-start gap-2 text-[#453E38]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D18]" />
            <div>
              <span className="text-[#7A7067]">发生地点：</span>
              <span className="font-medium text-[#1F1B18]">{event.location}</span>
            </div>
          </div>
        </div>

        {/* 关键词标签 */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-[#B08D57]" />
          {event.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-xs border border-[#E5DAC9] bg-[#FAF7F2] px-2.5 py-0.5 text-xs text-[#453E38]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* 主配图（重大事件展示历史高清配图，支持灯箱放大） */}
        {event.image && (
          <div className="mt-6">
            <ArchivalImage
              src={event.image}
              alt={event.title}
              caption={event.imageCaption}
              credit={event.imageCredit}
              aspectClass="aspect-[16/9] max-h-[480px]"
              enableLightbox
            />
          </div>
        )}
      </header>

      {/* 正文与右侧关联人物脉络 */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* 主史料阅读区 */}
        <article className="min-w-0 space-y-8 lg:col-span-8">
          {/* 导语提要 */}
          <div className="rounded-md border-l-4 border-[#8C1D18] bg-[#F3ECE1]/80 px-5 py-4">
            <div className="text-xs font-semibold tracking-widest text-[#8C1D18]">
              事件提要
            </div>
            <p className="mt-1.5 text-sm leading-8 text-[#1F1B18] sm:text-base">
              {event.summary}
            </p>
          </div>

          {/* 历史背景 */}
          <section
            id="section-background"
            className="scroll-mt-24 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-7"
          >
            <h2 className="flex items-center gap-2.5 border-b border-[#E5DAC9] pb-3 font-serif-title text-xl font-bold text-[#1F1B18] sm:text-2xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#8C1D18]/10 text-[#8C1D18]">
                <Compass className="h-4 w-4" />
              </span>
              历史背景
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-8 text-[#453E38] sm:text-base sm:leading-8">
              {event.background.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>

          {/* 经过概述 */}
          <section
            id="section-overview"
            className="scroll-mt-24 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-7"
          >
            <h2 className="flex items-center gap-2.5 border-b border-[#E5DAC9] pb-3 font-serif-title text-xl font-bold text-[#1F1B18] sm:text-2xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#8C1D18]/10 text-[#8C1D18]">
                <BookOpen className="h-4 w-4" />
              </span>
              经过概述
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-8 text-[#453E38] sm:text-base sm:leading-8">
              {event.overview.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* 核心史实要点 */}
            {event.keyPoints.length > 0 && (
              <div className="mt-6 rounded-sm border border-[#D8BF93]/60 bg-[#FAF7F2] p-4 sm:p-5">
                <h3 className="font-serif-title text-sm font-bold tracking-wider text-[#8C1D18]">
                  关键史实要点
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {event.keyPoints.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-7 text-[#453E38]"
                    >
                      <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-[#8C1D18]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 历史文献引述 */}
          {event.quote && (
            <blockquote className="chronicle-frame relative rounded-md bg-[#FFFDF9] px-6 py-6 sm:px-8">
              <Quote className="h-6 w-6 text-[#B08D57]/70" />
              <p className="mt-2 font-serif-title text-lg leading-9 font-semibold text-[#1F1B18] sm:text-xl">
                “{event.quote.text}”
              </p>
              <footer className="mt-3 text-right text-xs text-[#7A7067] sm:text-sm">
                —— {event.quote.source}
              </footer>
            </blockquote>
          )}

          {/* 历史影响与意义 */}
          <section
            id="section-impact"
            className="scroll-mt-24 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-7"
          >
            <h2 className="flex items-center gap-2.5 border-b border-[#E5DAC9] pb-3 font-serif-title text-xl font-bold text-[#1F1B18] sm:text-2xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#8C1D18]/10 text-[#8C1D18]">
                <Sparkles className="h-4 w-4" />
              </span>
              历史影响与意义
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-8 text-[#453E38] sm:text-base sm:leading-8">
              {event.impact.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
        </article>

        {/* 侧边栏：章节锚点 + 关联历史人物脉络 */}
        <aside className="min-w-0 space-y-6 lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-22">
            {/* PC 章节快速定位 */}
            <div className="hidden rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4 lg:block">
              <h3 className="border-b border-[#E5DAC9] pb-2 text-xs font-semibold tracking-widest text-[#8C1D18]">
                本篇目录
              </h3>
              <nav className="mt-2.5 flex flex-col gap-1 text-sm">
                {[
                  { id: 'section-background', label: '一、历史背景' },
                  { id: 'section-overview', label: '二、经过概述与要点' },
                  { id: 'section-impact', label: '三、历史影响与意义' },
                  { id: 'section-figures', label: '四、关联历史人物' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToSection(item.id)}
                    className="rounded-xs px-2.5 py-1.5 text-left text-xs text-[#453E38] transition hover:bg-[#FAF7F2] hover:text-[#8C1D18]"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* 关联历史人物脉络 */}
            <section
              id="section-figures"
              className="scroll-mt-24 rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5"
            >
              <div className="flex items-center justify-between border-b border-[#E5DAC9] pb-3">
                <h3 className="flex items-center gap-2 font-serif-title text-base font-bold text-[#1F1B18]">
                  <Users className="h-4 w-4 text-[#8C1D18]" />
                  关联历史人物
                </h3>
                <span className="text-xs text-[#7A7067]">
                  共 {linkedFigures.length} 位
                </span>
              </div>

              {linkedFigures.length === 0 ? (
                <p className="mt-4 text-xs text-[#7A7067]">
                  暂无单独关联的人物档案。
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {linkedFigures.map(({ figure, role }) => (
                    <Link
                      key={figure.id}
                      to={`/figures/${figure.id}`}
                      className="group flex items-start gap-3 rounded-sm border border-[#E5DAC9]/80 bg-[#FAF7F2]/70 p-3 transition hover:border-[#8C1D18]/50 hover:bg-[#FAF7F2]"
                    >
                      <img
                        src={resolveAssetPath(figure.portrait)}
                        alt={figure.name}
                        loading="lazy"
                        className="archival-photo h-14 w-11 shrink-0 rounded-xs object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-serif-title text-sm font-bold text-[#1F1B18] group-hover:text-[#8C1D18]">
                            {figure.name}
                          </span>
                          <span className="text-[11px] text-[#7A7067]">
                            {figure.lifespan}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#453E38]">
                          {role}
                        </p>
                        <span className="mt-1.5 inline-flex items-center gap-0.5 text-[11px] font-medium text-[#8C1D18]">
                          查看人物生平
                          <ChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </aside>
      </div>

      {/* 前后历史事件串联导航 */}
      <nav
        aria-label="前后历史事件导航"
        className="mt-10 grid gap-4 border-t border-[#E5DAC9] pt-8 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            to={`/events/${prev.id}`}
            className="group flex flex-col rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4 transition hover:border-[#8C1D18]/50 hover:shadow-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[#7A7067]">
              <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
              上一事件 · {prev.year}年
              <span className="rounded-xs bg-[#F3ECE1] px-1.5 py-0.5 text-[10px] text-[#6B5A45]">
                {prev.significance === 'major' ? '重大' : '衔接'}
              </span>
            </span>
            <span className="mt-1.5 font-serif-title text-base font-bold text-[#1F1B18] group-hover:text-[#8C1D18]">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {next && (
          <Link
            to={`/events/${next.id}`}
            className="group flex flex-col items-end rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-4 text-right transition hover:border-[#8C1D18]/50 hover:shadow-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[#7A7067]">
              <span className="rounded-xs bg-[#F3ECE1] px-1.5 py-0.5 text-[10px] text-[#6B5A45]">
                {next.significance === 'major' ? '重大' : '衔接'}
              </span>
              下一事件 · {next.year}年
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1.5 font-serif-title text-base font-bold text-[#1F1B18] group-hover:text-[#8C1D18]">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
