import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Search, User, X } from 'lucide-react';
import { EVENTS, FIGURES, searchHistory } from '../data';
import { PeriodBadge } from './PeriodBadge';
import { resolveAssetPath } from '../utils/asset';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const HOT_QUERIES = [
  '遵义会议',
  '改革开放',
  '两弹一星',
  '毛泽东',
  '邓小平',
  '南昌起义',
  '脱贫攻坚',
  '长征',
];

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const { events, figures } = useMemo(() => searchHistory(query), [query]);
  const totalCount = events.length + figures.length;

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const goTo = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局史料检索"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1F1B18]/60 px-3 pt-12 pb-6 backdrop-blur-xs sm:px-4 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#D8BF93]/70 bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 搜索输入框 */}
        <div className="flex items-center gap-3 border-b border-[#E5DAC9] bg-[#FAF7F2] px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-[#8C1D18]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索历史事件、年代、地点、人物或关键词（如：遵义会议、1978、周恩来）..."
            className="w-full bg-transparent text-sm text-[#1F1B18] placeholder:text-[#7A7067] focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索词"
              className="rounded p-1 text-[#7A7067] hover:bg-[#EDE4D5] hover:text-[#1F1B18]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#E5DAC9] px-2 py-0.5 text-xs text-[#7A7067] hover:border-[#8C1D18]/40 hover:text-[#8C1D18]"
          >
            ESC
          </button>
        </div>

        {/* 内容区 */}
        <div className="overflow-y-auto px-4 py-4 sm:px-5">
          {!query.trim() ? (
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-wider text-[#7A7067] uppercase">
                常用史料检索词
              </p>
              <div className="flex flex-wrap gap-2">
                {HOT_QUERIES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="rounded-sm border border-[#E5DAC9] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#453E38] transition hover:border-[#8C1D18] hover:bg-[#8C1D18]/5 hover:text-[#8C1D18]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <p className="pt-2 text-xs leading-relaxed text-[#7A7067]">
                支持多词组合搜索，覆盖全部 {EVENTS.length} 件历史事件（含重大里程碑与阶段衔接节点）的背景、经过概述与历史影响，以及 {FIGURES.length} 位历史人物的生平大事记。
              </p>
            </div>
          ) : totalCount === 0 ? (
            <div className="py-12 text-center">
              <BookOpen className="mx-auto h-9 w-9 text-[#B08D57]/60" />
              <p className="mt-3 font-serif-title text-base text-[#1F1B18]">
                未找到与“{query}”相关的史料条目
              </p>
              <p className="mt-1 text-xs text-[#7A7067]">
                建议尝试更简短的关键词，如年代（1949）、会议名或人物姓名
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {figures.length > 0 && (
                <section>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#8C1D18]">
                      <User className="h-3.5 w-3.5" />
                      历史人物（{figures.length}）
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {figures.map((fig) => (
                      <button
                        key={fig.id}
                        type="button"
                        onClick={() => goTo(`/figures/${fig.id}`)}
                        className="group flex w-full items-center gap-3.5 rounded-sm border border-[#E5DAC9]/80 bg-[#FAF7F2]/60 p-2.5 text-left transition hover:border-[#8C1D18]/50 hover:bg-[#FAF7F2]"
                      >
                        <img
                          src={resolveAssetPath(fig.portrait)}
                          alt={fig.name}
                          className="archival-photo h-12 w-10 shrink-0 rounded-xs object-cover object-top"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-serif-title text-sm font-semibold text-[#1F1B18] group-hover:text-[#8C1D18]">
                              {fig.name}
                            </span>
                            <span className="text-xs text-[#7A7067]">{fig.lifespan}</span>
                            <span className="rounded-xs bg-[#8C1D18]/8 px-1.5 py-0.5 text-[11px] text-[#8C1D18]">
                              {fig.group}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#453E38]">
                            {fig.brief}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#B08D57] transition group-hover:translate-x-0.5 group-hover:text-[#8C1D18]" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {events.length > 0 && (
                <section>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#8C1D18]">
                      <Calendar className="h-3.5 w-3.5" />
                      历史事件（{events.length}）
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {events.map((evt) => (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => goTo(`/events/${evt.id}`)}
                        className="group flex w-full items-start gap-3.5 rounded-sm border border-[#E5DAC9]/80 bg-[#FAF7F2]/60 p-3 text-left transition hover:border-[#8C1D18]/50 hover:bg-[#FAF7F2]"
                      >
                        <div className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xs border border-[#B08D57]/40 bg-[#FFFDF9] font-serif-title">
                          <span className="text-sm font-bold text-[#8C1D18]">{evt.year}</span>
                          <span className="text-[10px] text-[#7A7067]">年</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif-title text-sm font-semibold text-[#1F1B18] group-hover:text-[#8C1D18]">
                              {evt.title}
                            </span>
                            <span
                              className={`rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
                                evt.significance === 'major'
                                  ? 'bg-[#8C1D18]/10 text-[#8C1D18]'
                                  : 'bg-[#B08D57]/15 text-[#8A6A36]'
                              }`}
                            >
                              {evt.significance === 'major' ? '重大' : '衔接'}
                            </span>
                            <PeriodBadge periodId={evt.periodId} compact />
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#453E38]">
                            {evt.summary}
                          </p>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#B08D57] transition group-hover:translate-x-0.5 group-hover:text-[#8C1D18]" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
