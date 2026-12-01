import React from 'react';
<<<<<<< HEAD
import { Briefcase, CheckCircle2, Sparkles } from 'lucide-react';

export default function PlacementPredictor({ student }) {
  if (!student) return null;
  const { placement } = student;

  const badgeColor =
    placement.probability >= 80
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
      : placement.probability >= 60
      ? 'bg-amber-50 text-amber-700 border-amber-200/70'
      : 'bg-rose-50 text-rose-700 border-rose-200/70';

  return (
    <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Briefcase className="w-4 h-4 text-emerald-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Placement Prediction</h3>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${badgeColor}`}>
            {placement.tier}
          </span>
        </div>

        <div className="flex items-end justify-between my-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Selection Prob.</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{placement.probability}%</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Est. CTC Range</p>
            <p className="text-sm font-bold text-emerald-600 mt-1">{placement.expectedPackageLpa}</p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Key Positive Factors</p>
          {placement.topStrengths.map((strength, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{strength}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-start gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#1464F6] shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800">AI Tip: </span>
          {placement.improvementTip}
        </p>
      </div>
    </div>
=======
import { Briefcase, TrendingUp, CheckCircle2 } from 'lucide-react';

export default function PlacementPredictor({ student }) {
  if (!student) return null;

  const probability = Number(student.placementProbability || 0);
  const tier = student.placementTier || (probability >= 75 ? 'Industry Ready' : probability >= 50 ? 'Competitive' : 'Developing');
  const snap = student.profileSnapshot || {};
  const placementSims = (student.simulations || []).filter((s) => s.area === 'Placement');

  const badgeStyle =
    probability >= 75
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : probability >= 50
      ? 'text-blue-700 bg-blue-50 border-blue-200'
      : probability >= 30
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-rose-700 bg-rose-50 border-rose-200';

  const barColor =
    probability >= 75
      ? 'bg-emerald-500'
      : probability >= 50
      ? 'bg-[#1464F6]'
      : probability >= 30
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <section className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-50 rounded-xl">
              <Briefcase className="w-4 h-4 text-emerald-600" />
            </span>
            <h3 className="text-sm font-bold text-slate-800">Placement Readiness</h3>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${badgeStyle}`}>
            {tier}
          </span>
        </div>

        <p className="text-[11px] text-slate-400 font-semibold uppercase">Placement Probability</p>
        <div className="flex items-baseline justify-between gap-3 mt-1">
          <p className="text-3xl font-bold text-slate-800">{probability.toFixed(1)}%</p>
          <span className="text-xs font-semibold text-slate-500">
            Outcome: <strong className="text-slate-700">{student.placementPredictedClass === 'Placed' ? 'Likely Placed' : 'Needs Boost'}</strong>
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${Math.max(0, Math.min(100, probability))}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="text-[10px] text-slate-400 block">Projects</span>
            <span className="text-xs font-bold text-slate-800">{snap.projects ?? 0}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="text-[10px] text-slate-400 block">Aptitude</span>
            <span className="text-xs font-bold text-slate-800">{snap.aptitudeScore ?? 60}/100</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="text-[10px] text-slate-400 block">Training</span>
            <span className="text-xs font-bold text-slate-800">{snap.placementTraining || 'No'}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <p className="text-[11px] font-semibold text-slate-600 uppercase flex items-center gap-1.5 mb-2">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          Simulated Probability Gains
        </p>
        {placementSims.length > 0 ? (
          <ul className="space-y-1.5">
            {placementSims.slice(0, 2).map((sim, idx) => (
              <li key={idx} className="text-[11px] p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-emerald-900">
                <span className="font-semibold block">{sim.action}</span>
                <span className="text-emerald-700">{sim.impact}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <p className="text-[11px] font-medium">Strong placement profile across internships, projects, and aptitude.</p>
          </div>
        )}
      </div>
    </section>
>>>>>>> origin/amit
  );
}