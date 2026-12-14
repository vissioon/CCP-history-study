import { useEffect, useState } from 'react';
import { Expand, ImageOff, X } from 'lucide-react';
import { resolveAssetPath } from '../utils/asset';

interface ArchivalImageProps {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  aspectClass?: string;
  objectPositionClass?: string;
  enableLightbox?: boolean;
  className?: string;
}

export function ArchivalImage({
  src,
  alt,
  caption,
  credit,
  aspectClass = 'aspect-[16/10]',
  objectPositionClass = 'object-center',
  enableLightbox = false,
  className = '',
}: ArchivalImageProps) {
  const [failed, setFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const resolvedSrc = resolveAssetPath(src);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <figure className={`overflow-hidden ${className}`}>
        <div
          className={`relative w-full overflow-hidden bg-[#EDE4D5] ${aspectClass} ${
            enableLightbox && !failed ? 'cursor-zoom-in group' : ''
          }`}
          onClick={() => {
            if (enableLightbox && !failed) setLightboxOpen(true);
          }}
        >
          {failed ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F3ECE1] to-[#E6D9C5] px-4 text-center text-[#7A7067]">
              <ImageOff className="h-7 w-7 opacity-60" />
              <span className="font-serif-title text-sm text-[#453E38]">{alt}</span>
            </div>
          ) : (
            <>
              <img
                src={resolvedSrc}
                alt={alt}
                loading="lazy"
                onError={() => setFailed(true)}
                className={`archival-photo h-full w-full object-cover ${objectPositionClass}`}
              />
              {enableLightbox && (
                <button
                  type="button"
                  aria-label="放大查看历史配图"
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-sm bg-[#1F1B18]/75 px-2.5 py-1.5 text-xs text-[#FAF7F2] backdrop-blur-xs transition hover:bg-[#8C1D18]"
                >
                  <Expand className="h-3.5 w-3.5" />
                  <span>查看大图</span>
                </button>
              )}
            </>
          )}
        </div>

        {(caption || credit) && (
          <figcaption className="mt-2.5 flex flex-col gap-0.5 border-l-2 border-[#B08D57]/60 pl-3 text-xs leading-relaxed text-[#7A7067]">
            {caption && <span className="text-[#453E38]">{caption}</span>}
            {credit && <span className="text-[11px] opacity-85">资料来源：{credit}</span>}
          </figcaption>
        )}
      </figure>

      {lightboxOpen && !failed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14100E]/90 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="关闭大图预览"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-[#FAF7F2] transition hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="flex max-h-[90vh] max-w-5xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={resolvedSrc}
              alt={alt}
              className="max-h-[76vh] w-auto rounded-sm border border-[#B08D57]/40 object-contain shadow-2xl"
            />
            {(caption || credit) && (
              <div className="max-w-3xl text-center">
                {caption && (
                  <p className="text-sm leading-relaxed text-[#FAF7F2]">{caption}</p>
                )}
                {credit && (
                  <p className="mt-1 text-xs text-[#D8BF93]/85">资料来源：{credit}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
