import SectionHeading from "../../components/SectionHeading";
import { useState } from "react";

const Music = () => {
  const [activeCard, setActiveCard] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playlists = [
    {
      id: 1,
      title: "Coding Vibes",
      mood: "Focus & Flow",
      icon: "💻",
      tracks: 42,
    },
    {
      id: 2,
      title: "Midnight Chill",
      mood: "Ambient & Deep",
      icon: "🌙",
      tracks: 38,
    },
    {
      id: 3,
      title: "Focus Beats",
      mood: "Productive Energy",
      icon: "⚡",
      tracks: 51,
    },
  ];

  return (
    <section className="route-page">
      <div>
        <SectionHeading title="In Rhythm With Creativity">
          Where every beat reflects my imagination.
        </SectionHeading>
        <div className="max-w-3xl mx-auto mb-16">
          <div className="panel panel-pad">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              {/* Album Art */}
              <div className="relative flex-shrink-0">
                <div
                  className={`w-48 h-48 rounded-2xl bg-[var(--tint)] border border-[var(--line-active)] flex items-center justify-center text-6xl transition-all duration-300 ${
                    isPlaying ? "animate-pulse" : ""
                  }`}
                >
                  🎵
                </div>
                {/* Equalizer Bars */}
                {isPlaying && (
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={`eq-${i}`}
                        className="w-1 bg-purple-400 rounded-full"
                        style={{
                          animation: `equalizer ${0.5 + Math.random() * 0.5}s ease-in-out infinite`,
                          animationDelay: `${i * 0.1}s`,
                          height: "20px",
                        }}
                      ></div>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  Creative Symphony
                </h3>
                <p className="text-purple-300 mb-4">My Featured Playlist</p>
                <p className="text-gray-400 mb-6 text-sm sm:text-base">
                  A curated collection of tracks that fuel my creativity and accompany my development journey.
                </p>

                {/* Play Button */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="btn" aria-pressed={isPlaying}
                >
                  <span className="flex items-center gap-2">
                    {isPlaying ? "⏸️ Pause" : "▶️ Play"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mood Playlists */}
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white text-center mb-8">
            Explore My Moods
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                onMouseEnter={() => setActiveCard(playlist.id)}
                onMouseLeave={() => setActiveCard(null)}
                className="panel panel-pad interactive-panel relative group"
              >
                {/* Content */}
                <div className="relative z-10">
                  <div className="text-5xl mb-4 text-center group-hover:scale-105 transition-transform duration-300">{playlist.icon}</div>
                  <h3 className="text-xl font-bold text-white mb-2 text-center">
                    {playlist.title}
                  </h3>
                  <p className="text-purple-300/80 text-sm text-center mb-4">{playlist.mood}</p>

                  {/* Track Count */}
                  <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                    <span>🎧</span>
                    <span>{playlist.tracks} tracks</span>
                  </div>

                  {/* Floating Equalizer Effect */}
                  {activeCard === playlist.id && (
                    <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 flex gap-1">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={`mini-eq-${i}`}
                          className="w-0.5 bg-purple-400 rounded-full"
                          style={{
                            animation: `equalizer ${0.4 + Math.random() * 0.3}s ease-in-out infinite`,
                            animationDelay: `${i * 0.1}s`,
                            height: "12px",
                          }}
                        ></div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Tagline */}
        <div className="text-center mt-16">
          <p className="text-gray-400 text-sm">
            Music is the soundtrack to my creative process 🎶
          </p>
        </div>
      </div>

      {/* Custom Animations */}
      <style>{'@keyframes equalizer { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }'}</style>
    </section>
  );
};

export default Music;
