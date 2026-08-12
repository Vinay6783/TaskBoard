import React, { useState } from 'react';
import { ChevronDown, RefreshCw, Award, Zap, TrendingUp, Sparkles } from 'lucide-react';
import { ConsistencyMetrics, Task, DailySchedule } from '../types';

interface AnalyticsViewProps {
  metrics: ConsistencyMetrics;
  tasks: Task[];
  schedule: DailySchedule;
  onRefreshSummary?: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  metrics,
  tasks,
  schedule,
  onRefreshSummary,
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('This Month');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [customSummary, setCustomSummary] = useState<string | null>(null);

  const handleGenerateSummary = () => {
    setIsAiGenerating(true);
    setTimeout(() => {
      setIsAiGenerating(false);
      setCustomSummary(
        `Based on your active task output, you achieved 14 consecutive focus days with strong execution in Deep Work (${
          metrics.focusDistribution[0]?.percentage || 45
        }%). Task throughput remains high with consistent morning completion rates. Maintain your current time-blocking ritual for maximum output.`
      );
    }, 800);
  };

  const summaryToDisplay = customSummary || metrics.summaryText;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Title & Description */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight mb-1">
          Consistency Report
        </h1>
        <p className="text-xs md:text-sm text-slate-500 max-w-2xl leading-relaxed">
          A detailed analysis of your focused efforts and sustained momentum over the past thirty days.
        </p>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Key Metrics Column (Left 4 Cols) */}
        <div className="md:col-span-4 flex flex-col gap-6">
          {/* Consistency Score Card */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between h-48 relative overflow-hidden">
            <div className="z-10">
              <div className="flex justify-between items-end mb-1">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Consistency Score
                </h2>
                <span className="text-xl font-bold text-emerald-600">{metrics.score}%</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Last 30 Days</p>
            </div>

            <div className="z-10 flex items-end justify-between">
              <span className="text-4xl font-extrabold text-slate-900">
                {metrics.score}%
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md">
                {metrics.percentile}
              </span>
            </div>

            {/* Decorative Outline */}
            <div className="absolute -bottom-10 -right-10 opacity-5 pointer-events-none">
              <div className="w-40 h-40 rounded-full border-[18px] border-slate-900"></div>
            </div>
          </div>

          {/* Current Streak Dark Card */}
          <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg flex flex-col justify-between h-48">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Streak</span>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-white">{metrics.streakDays} Days</div>
              <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Next milestone in 2 days</p>
            </div>

            <div className="flex items-end gap-1.5 mt-2">
              <div className="h-1.5 flex-1 bg-emerald-500 rounded-full"></div>
              <div className="h-1.5 flex-1 bg-emerald-500 rounded-full"></div>
              <div className="h-1.5 flex-1 bg-emerald-500 rounded-full"></div>
              <div className="h-1.5 flex-1 bg-emerald-500 rounded-full"></div>
              <div className="h-1.5 flex-1 bg-slate-700 rounded-full"></div>
              <div className="h-1.5 flex-1 bg-slate-700 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Charts & Distribution Column (Right 8 Cols) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          {/* Completion Trend Card */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between min-h-[260px]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">
                Completion Trend
              </h2>
              <div className="relative">
                <button className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                  <span>{selectedTimeframe}</span>
                  <ChevronDown size={14} />
                </button>
              </div>
            </div>

            {/* CSS Bar Chart */}
            <div className="h-36 flex items-end justify-between gap-3 px-2 border-b border-slate-100 pb-2">
              {metrics.weeklyTrend.map((item, idx) => (
                <div
                  key={idx}
                  className={`w-full ${
                    idx === metrics.weeklyTrend.length - 1 ? 'bg-emerald-500' : 'bg-indigo-500 hover:bg-indigo-600'
                  } rounded-t-md transition-all relative group cursor-pointer`}
                  style={{ height: `${item.value}%` }}
                >
                  {/* Tooltip on hover */}
                  <div className="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded shadow z-20 whitespace-nowrap">
                    {item.value}% completed
                  </div>
                </div>
              ))}
            </div>

            {/* Axis Labels */}
            <div className="flex justify-between mt-3 text-xs font-semibold text-slate-500 px-2">
              {metrics.weeklyTrend.map((item, idx) => (
                <span key={idx} className="w-full text-center">
                  {item.day}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Row: Focus Distribution & Narrative Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Focus Distribution */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest mb-4">
                Focus Distribution
              </h2>
              <div className="space-y-4">
                {metrics.focusDistribution.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>{item.category}</span>
                      <span className="text-slate-900 font-bold">{item.percentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Summary Narrative */}
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 shadow-xs relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">
                    Weekly Summary
                  </h2>
                  <button
                    onClick={handleGenerateSummary}
                    disabled={isAiGenerating}
                    className="text-xs text-indigo-700 hover:text-indigo-900 font-bold flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 transition-colors shadow-2xs"
                    title="Generate insights summary"
                  >
                    <Sparkles size={13} className={isAiGenerating ? 'animate-spin' : ''} />
                    <span>{isAiGenerating ? 'Analyzing...' : 'Refresh AI'}</span>
                  </button>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {summaryToDisplay}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
                <span>Updated today at 11:00 AM</span>
                <span className="font-semibold text-slate-600">AI Intelligence Engine</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
