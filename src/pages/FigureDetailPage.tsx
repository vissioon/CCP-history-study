import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  ChevronRight,
  History,
  MapPin,
} from 'lucide-react';
import {
  getEventById,
  getEventsForFigure,
  getFigureById,
} from '../data';
import { ArchivalImage } from '../components/ArchivalImage';
import { PeriodBadge } from '../components/PeriodBadge';

export function FigureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const figure = id ? getFigureById(id) : undefined;

  if (!figure) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="font-serif-title text-2xl font-bold text-[#1F1B18]">
          未找到该历史人物档案
        </p>
        <Link
          to="/figures"
          className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#8C1D18] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#6B1410]"
        >
          <ArrowLeft className="h-4 w-4" />
          返回历史人物志
        </Link>
      </div>
    );
  }

  const relatedEvents = getEventsForFigure(figure.id);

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
        <Link to="/figures" className="hover:text-[#8C1D18]">
          历史人物志
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#1F1B18]">{figure.name}</span>
      </nav>

      {/* 人物档案头卡 */}
      <section className="chronicle-frame mt-5 rounded-md bg-[#FFFDF9] p-5 sm:p-8">
        <div className="grid gap-6 md:grid-cols-12 md:items-start">
          <div className="mx-auto w-44 sm:w-52 md:col-span-3 md:mx-0 md:w-full">
            <ArchivalImage
              src={figure.portrait}
              alt={figure.name}
              caption={figure.portraitCaption}
              credit={figure.portraitCredit}
              aspectClass="aspect-[3/4]"
              objectPositionClass="object-top"
              enableLightbox
            />
          </div>

          <div className="md:col-span-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="seal-stamp rounded-xs px-2.5 py-0.5 text-xs font-semibold">
                {figure.group}
              </span>
              {figure.periodIds.map((pid) => (
                <PeriodBadge key={pid} periodId={pid} compact />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <h1 className="font-serif-title text-3xl font-bold text-[#1F1B18] sm:text-4xl">
                {figure.name}
              </h1>
              <span className="font-serif-title text-base font-medium text-[#8C1D18] sm:text-lg">
                （{figure.lifespan}）
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#7A7067] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#B08D57]" />
                籍贯：{figure.birthplace}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#B08D57]" />
                关联历史事件：{relatedEvents.length} 件
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {figure.titles.map((title) => (
                <span
                  key={title}
                  className="rounded-xs border border-[#E5DAC9] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#453E38]"
                >
                  {title}
                </span>
              ))}
            </div>

            <p className="mt-5 border-l-3 border-[#8C1D18] bg-[#FAF7F2] px-4 py-3 text-sm leading-8 text-[#1F1B18] sm:text-base">
              {figure.brief}
            </p>
          </div>
        </div>
      </section>

      {/* 主体：左侧生平与完整生平大事时间轴 + 右侧关联历史事件全集 */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8">
          {/* 人物小传 */}
          <section className="rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 border-b border-[#E5DAC9] pb-3 font-serif-title text-xl font-bold text-[#1F1B18] sm:text-2xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#8C1D18]/10 text-[#8C1D18]">
                <BookOpen className="h-4 w-4" />
              </span>
              生平传略
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-8 text-[#453E38] sm:text-base">
              {figure.biography.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* 主要历史贡献 */}
            <div className="mt-6 rounded-sm border border-[#D8BF93]/60 bg-[#FAF7F2] p-4 sm:p-5">
              <h3 className="flex items-center gap-1.5 font-serif-title text-sm font-bold tracking-wider text-[#8C1D18]">
                <Award className="h-4 w-4" />
                核心历史贡献
              </h3>
              <ul className="mt-3 space-y-2.5">
                {figure.contributions.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-7 text-[#453E38]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8C1D18]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 生平历史事件时间轴 */}
          <section className="rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#E5DAC9] pb-3">
              <h2 className="flex items-center gap-2.5 font-serif-title text-xl font-bold text-[#1F1B18] sm:text-2xl">
                <span className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#8C1D18]/10 text-[#8C1D18]">
                  <History className="h-4 w-4" />
                </span>
                生平大事与历史坐标
              </h2>
              <span className="text-xs text-[#7A7067]">按时间演进</span>
            </div>

            <div className="relative mt-6 pl-6 sm:pl-8">
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-2 w-0.5 bg-gradient-to-b from-[#8C1D18] via-[#B08D57]/70 to-[#8C1D18]/30 sm:left-2.5"
              />

              <div className="space-y-6">
                {figure.lifeTimeline.map((item, idx) => {
                  const linkedEvent = item.eventId
                    ? getEventById(item.eventId)
                    : undefined;

                  return (
                    <div key={idx} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute top-1.5 -left-[21px] h-3 w-3 rounded-full border-2 border-[#FFFDF9] sm:-left-[27px] ${
                          linkedEvent
                            ? 'bg-[#8C1D18] ring-2 ring-[#8C1D18]/25'
                            : 'bg-[#B08D57]'
                        }`}
                      />

                      <div className="font-serif-title text-xs font-bold tracking-wider text-[#8C1D18] sm:text-sm">
                        {item.year}
                      </div>
                      <h3 className="mt-1 font-serif-title text-base font-bold text-[#1F1B18] sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-[#453E38]">
                        {item.description}
                      </p>

                      {linkedEvent && (
                        <Link
                          to={`/events/${linkedEvent.id}`}
                          className="group mt-3 flex items-center justify-between gap-3 rounded-sm border border-[#8C1D18]/25 bg-[#8C1D18]/[0.04] px-3.5 py-2.5 transition hover:border-[#8C1D18] hover:bg-[#8C1D18]/[0.08]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-[#8C1D18]">
                              关联本站重大历史事件
                            </div>
                            <div className="line-clamp-2 font-serif-title text-sm font-bold text-[#1F1B18] sm:truncate">
                              {linkedEvent.title}（{linkedEvent.dateDisplay}）
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-[#8C1D18]">
                            详阅
                            <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                          </span>
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* 右侧：参与的全部关联历史事件列表 */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="rounded-md border border-[#E5DAC9] bg-[#FFFDF9] p-5 lg:sticky lg:top-22">
            <div className="flex items-center justify-between border-b border-[#E5DAC9] pb-3">
              <h2 className="flex items-center gap-2 font-serif-title text-base font-bold text-[#1F1B18]">
                <Calendar className="h-4 w-4 text-[#8C1D18]" />
                参与的历史事件脉络
              </h2>
              <span className="text-xs text-[#7A7067]">
                {relatedEvents.length} 件
              </span>
            </div>

            {relatedEvents.length === 0 ? (
              <p className="mt-4 text-xs text-[#7A7067]">暂无关联事件</p>
            ) : (
              <div className="mt-4 space-y-3">
                {relatedEvents.map(({ event, role }) => (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className="group block rounded-sm border border-[#E5DAC9]/80 bg-[#FAF7F2]/70 p-3.5 transition hover:border-[#8C1D18]/50 hover:bg-[#FAF7F2]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif-title font-bold text-[#8C1D18]">
                          {event.year}年
                        </span>
                        <span
                          className={`rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
                            event.significance === 'major'
                              ? 'bg-[#8C1D18]/10 text-[#8C1D18]'
                              : 'bg-[#B08D57]/15 text-[#8A6A36]'
                          }`}
                        >
                          {event.significance === 'major' ? '重大' : '衔接'}
                        </span>
                      </div>
                      <PeriodBadge periodId={event.periodId} compact />
                    </div>
                    <h3 className="mt-1.5 font-serif-title text-sm font-bold text-[#1F1B18] group-hover:text-[#8C1D18]">
                      {event.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#453E38]">
                      {role}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-0.5 text-[11px] font-medium text-[#8C1D18]">
                      前往事件档案
                      <ChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/figures"
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#E5DAC9] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#453E38] transition hover:border-[#8C1D18]/40 hover:text-[#8C1D18]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回全部历史人物
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
