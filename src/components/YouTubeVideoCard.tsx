import { useState } from 'react';
import { Clock, ExternalLink, Play, Video } from 'lucide-react';
import { PreventionVideo } from '../data/videos';

interface YouTubeVideoCardProps {
  video: PreventionVideo;
  compact?: boolean;
}

/**
 * Click-to-play privacy-enhanced YouTube embed with thumbnail fallback and direct link.
 * Avoids eager heavy iframes until user clicks Play.
 */
const SAFE_YT_ID = /^[A-Za-z0-9_-]{11}$/;

export function YouTubeVideoCard({ video, compact = false }: YouTubeVideoCardProps) {
  const [playing, setPlaying] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const safeId = SAFE_YT_ID.test(video.id) ? video.id : '';
  const watchUrl = safeId ? `https://www.youtube.com/watch?v=${safeId}` : 'https://www.youtube.com/';
  const thumbUrl = safeId ? `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg` : '';

  return (
    <article className="crisp-card rounded-2xl overflow-hidden flex flex-col bg-white">
      <div className={`relative w-full aspect-video bg-[#0B1221] overflow-hidden`}>
        {playing && safeId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`}
            title={video.title}
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.title}`}
            className="group relative w-full h-full block cursor-pointer text-start"
          >
            {!thumbError ? (
              <img
                src={thumbUrl}
                alt={video.title}
                referrerPolicy="no-referrer"
                onError={() => setThumbError(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
                <Video size={36} className="text-white/80" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-center justify-center">
              <span className="w-14 h-10 rounded-xl bg-[#FF0000] group-hover:bg-[#E00000] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                <Play size={20} fill="#ffffff" color="#ffffff" className="ms-0.5" />
              </span>
            </div>
            <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/80 text-white text-[11px] font-mono font-semibold tabular-nums">
              <Clock size={11} />
              {video.duration}
            </span>
          </button>
        )}
      </div>

      <div className={`${compact ? 'p-3.5' : 'p-4'} flex-1 flex flex-col justify-between gap-2.5`}>
        <div>
          <h4 className={`font-bold text-[#0B1221] leading-snug ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]'}`}>
            {video.title}
          </h4>
          <p className="text-xs font-medium text-blue-700 mt-0.5">
            {video.channel}
          </p>
          {!compact && (
            <p className="text-xs text-[#334155] leading-relaxed mt-1.5">
              {video.summary}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <Play size={12} fill="currentColor" />
            {playing ? 'Playing inline' : 'Watch here'}
          </button>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-[#1E293B] hover:text-[#0F62FE] inline-flex items-center gap-1"
          >
            YouTube
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </article>
  );
}
