import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { dataService } from '../services/dataService';
import { TeamMember } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

export const TeamPage: React.FC = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    dataService.getTeam().then(setTeam);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <SeoHead
        title="Our Team"
        description="Meet NEXORA STUDIOS game developers, 3D artists, animators, QA engineers, and project producers."
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-3">
          <Badge variant="purple">Studio Specialists</Badge>
          <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
            The Team Behind NEXORA STUDIOS
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every project is personally built by dedicated game designers, programmers, 2D/3D
            artists, animators, QA engineers, and producers. Representative studio profiles below
            can be managed and updated through the Admin Dashboard.
          </p>
        </div>
        <Link to="/consultation">
          <Button icon={<Users className="w-4 h-4" />}>Work With Our Team</Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => (
          <article key={member.id} className="nx-card nx-card-hover p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                {member.avatarUrl ? (
                  <img
                    src={member.avatarUrl}
                    alt={member.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-purple-500/30"
                  />
                ) : (
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${member.accentGradient} flex items-center justify-center font-display font-bold text-xl text-white shadow-lg`}
                  >
                    {member.initials}
                  </div>
                )}
                {member.isDemoProfile && <Badge variant="demo">Demo Profile</Badge>}
              </div>

              <div>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {member.name}
                </h2>
                <p className="text-xs font-semibold text-purple-600 dark:text-cyan-300">
                  {member.role}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {member.specialty}
                </p>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {member.bio}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-200 dark:border-white/10">
              {member.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
