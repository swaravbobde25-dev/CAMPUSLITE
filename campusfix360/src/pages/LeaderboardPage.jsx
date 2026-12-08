import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, Wrench, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { SkeletonList } from '../components/SkeletonLoader';

export default function LeaderboardPage() {
  const [topReporters, setTopReporters] = useState([]);
  const [topTeams, setTopTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getLeaderboard()
      .then((data) => {
        if (active) {
          setTopReporters(data.topReporters || []);
          setTopTeams(data.topTeams || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1">
          <Trophy className="w-4 h-4 text-amber-400" />
          Community Recognition
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Campus Heroes Leaderboard
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Celebrating students who spot hazards early and maintenance teams who resolve them fast.
        </p>
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Top Student Changemakers
            </h2>
            {topReporters.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No student reports logged yet. Be the first Campus Hero!
              </p>
            ) : (
              <div className="space-y-3">
                {topReporters.map((hero, idx) => (
                  <motion.div
                    key={hero.id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3.5 rounded-xl bg-[#0D0B16] border border-purple-500/20 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                          idx === 0
                            ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                            : idx === 1
                            ? 'bg-slate-400/20 text-slate-200 border border-slate-300/40'
                            : idx === 2
                            ? 'bg-orange-500/20 text-orange-300 border border-orange-400/40'
                            : 'bg-purple-500/15 text-purple-300 border border-purple-500/25'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{hero.name}</p>
                        <p className="text-xs text-slate-400">
                          {hero.rollNo} • {hero.reports} {hero.reports === 1 ? 'report' : 'reports'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-purple-300">
                        {hero.impact} pts
                      </p>
                      <p className="text-[11px] text-slate-400">students helped</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-fuchsia-400" />
              Top Maintenance Teams
            </h2>
            {topTeams.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No resolved tickets yet. Team rankings will appear as issues are resolved.
              </p>
            ) : (
              <div className="space-y-3">
                {topTeams.map((team, idx) => (
                  <motion.div
                    key={team.team}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3.5 rounded-xl bg-[#0D0B16] border border-purple-500/20 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/35 flex items-center justify-center">
                        <Medal className="w-4 h-4 text-fuchsia-300" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{team.team}</p>
                        <p className="text-xs text-slate-400">
                          {team.resolved} {team.resolved === 1 ? 'ticket' : 'tickets'} resolved
                        </p>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-xs font-bold text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {team.avgRating || '—'}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
