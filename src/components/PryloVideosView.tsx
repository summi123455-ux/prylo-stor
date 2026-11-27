import React, { useEffect, useState } from "react";
import { ArrowRight, Film, Heart, Pause, Play } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductImage } from "./ProductImage";

export const PryloVideosView: React.FC = () => {
  const { videos, navigateTarget, showToast } = useStore();
  const [playingId, setPlayingId] = useState<string | null>(videos[0]?.id || null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!playingId) return;
    const activeVideo = videos.find((v) => v.id === playingId);
    // Simulate smooth showcase progress bar for thumbnail-based highlights
    if (!activeVideo || activeVideo.videoUrl) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const current = prev[playingId] ?? 0;
        const next = current >= 100 ? 0 : current + 2;
        return { ...prev, [playingId]: next };
      });
    }, 180);
    return () => window.clearInterval(interval);
  }, [playingId, videos]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast("Updated video highlight");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-4 flex items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--prylo-primary)]">
            <Film className="w-4 h-4" strokeWidth={2.4} />
            <span>Prylo Video Showcase</span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[var(--prylo-text)] mt-0.5">
            Kerala Stories, Harvest Reels &amp; Product Demos
          </h1>
        </div>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--prylo-text)]">
            No Prylo videos published yet.
          </p>
          <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-1">
            Add showcase videos or reel highlights anytime from the Master Admin Panel.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {videos.map((vid) => {
            const isPlaying = playingId === vid.id;
            const isLiked = likedIds.includes(vid.id);
            const pct = progress[vid.id] ?? 0;

            return (
              <div
                key={vid.id}
                className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] overflow-hidden flex flex-col"
              >
                {/* 9:16 / 4:5 vertical reel frame */}
                <div className="relative aspect-[4/5] sm:aspect-[9/12] bg-[#2D1E12] overflow-hidden">
                  {vid.videoUrl ? (
                    <video
                      src={vid.videoUrl}
                      poster={vid.thumbnail}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <ProductImage
                        src={vid.thumbnail}
                        alt={vid.title}
                        className={`w-full h-full transition-transform duration-700 ${
                          isPlaying ? "scale-105" : "scale-100"
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1E130B]/95 via-[#2D1E12]/35 to-transparent" />

                      {/* Center Play/Pause Toggle */}
                      <button
                        type="button"
                        onClick={() => setPlayingId(isPlaying ? null : vid.id)}
                        aria-label={isPlaying ? `Pause ${vid.title}` : `Play ${vid.title}`}
                        className="absolute inset-0 flex items-center justify-center group"
                      >
                        <span className="w-14 h-14 rounded-full bg-[var(--prylo-primary)]/95 text-white flex items-center justify-center shadow-lg group-active:scale-95 transition-transform">
                          {isPlaying ? (
                            <Pause className="w-6 h-6" strokeWidth={2.5} />
                          ) : (
                            <Play className="w-6 h-6 ml-0.5" strokeWidth={2.5} fill="currentColor" />
                          )}
                        </span>
                      </button>

                      {/* Bottom Progress Bar */}
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                        <div
                          className="h-full bg-[var(--prylo-primary)] transition-all duration-150"
                          style={{ width: `${isPlaying ? pct : 0}%` }}
                        />
                      </div>
                    </>
                  )}

                  {/* Top-Right Duration + Like */}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#1E130B]/85 border border-white/15 backdrop-blur-xs text-white text-[11px] font-extrabold tabular-nums">
                      {vid.duration}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleLike(vid.id)}
                      aria-label="Like video"
                      className="w-9 h-9 rounded-full bg-white/90 text-[var(--prylo-primary)] flex items-center justify-center shadow-xs"
                    >
                      <Heart
                        className="w-4 h-4"
                        strokeWidth={2.4}
                        fill={isLiked ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                {/* Video Details & Shop CTA */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[var(--prylo-text)] leading-snug">
                      {vid.title}
                    </h2>
                    <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-1 leading-relaxed">
                      {vid.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTarget(vid.targetType, vid.targetId)}
                    className="w-full h-11 px-4 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Shop Featured Collection</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
