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
    <div className="space-y-8 pb-12 animate-in fade-in duration-200">
      {/* Title & Description */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#181919] mb-2 tracking-tight">
          Consistency Report
        </h1>
        <p className="text-lg font-sans text-[#444748] max-w-2xl leading-relaxed">
          A detailed analysis of your focused efforts and sustained momentum over the past thirty days.
        </p>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Key Metrics Column (Left 4 Cols) */}
        <div className="md:col-span-4 flex flex-col gap-6">
          {/* Consistency Score Card */}
          <div className="bg-[#ffffff] rounded-lg p-6 ink-border paper-shadow flex flex-col justify-between h-48 relative overflow-hidden">
            <div className="z-10">
              <h2 className="text-2xl font-serif font-medium text-[#181919] mb-1">
                Consistency Score
              </h2>
              <p className="text-xs font-semibold text-[#444748] uppercase tracking-wider font-sans">
                Last 30 Days
              </p>
            </div>

            <div className="z-10 flex items-end justify-between">
              <span className="text-5xl font-serif font-medium text-[#181919]">
                {metrics.score}%
              </span>
              <span className="text-xs font-semibold text-[#5c614d] bg-[#e0e5cc] px-2.5 py-1 rounded font-sans">
                {metrics.percentile}
              </span>
            </div>

            {/* Decorative Donut Circle Outline */}
            <div className="absolute -bottom-10 -right-10 opacity-5 pointer-events-none">
              <div className="w-40 h-40 rounded-full border-[18px] border-[#181919]"></div>
            </div>
          </div>

          {/* Current Streak Card */}
          <div className="bg-[#ffffff] rounded-lg p-6 ink-border paper-shadow flex flex-col justify-between h-48">
            <div>
              <h2 className="text-2xl font-serif font-medium text-[#181919] mb-1">
                Current Streak
              </h2>
              <p className="text-xs font-semibold text-[#444748] uppercase tracking-wider font-sans">
                Consecutive Days
              </p>
            </div>

            <div className="flex items-end justify-between">
              <span className="text-5xl font-serif font-medium text-[#181919]">
                {metrics.streakDays}
                <span className="text-xl font-serif text-[#444748] ml-1.5">days</span>
              </span>

              {/* Visual representation of streak bars */}
              <div className="flex items-end gap-1">
                <div className="w-2 h-6 bg-[#181919] rounded-xs"></div>
                <div className="w-2 h-8 bg-[#181919] rounded-xs"></div>
                <div className="w-2 h-10 bg-[#181919] rounded-xs"></div>
                <div className="w-2 h-12 bg-[#181919] rounded-xs"></div>
                <div className="w-2 h-14 bg-[#181919] rounded-xs"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts & Distribution Column (Right 8 Cols) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          {/* Completion Trend Card */}
          <div className="bg-[#ffffff] rounded-lg p-6 ink-border paper-shadow flex flex-col justify-between min-h-[260px]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-serif font-medium text-[#181919]">
                Completion Trend
              </h2>
              <div className="relative">
                <button className="text-xs font-semibold text-[#444748] hover:text-[#181919] transition-colors flex items-center gap-1 bg-[#efeeea] px-2.5 py-1 rounded ink-border">
                  <span>{selectedTimeframe}</span>
                  <ChevronDown size={14} />
                </button>
              </div>
            </div>

            {/* CSS Bar Chart */}
            <div className="h-36 flex items-end justify-between gap-3 px-2 border-b border-[#c4c7c7]/30 pb-2">
              {metrics.weeklyTrend.map((item, idx) => (
                <div
                  key={idx}
                  className="w-full bg-[#181919] hover:bg-[#2d2d2d] rounded-t-xs transition-all relative group cursor-pointer"
                  style={{ height: `${item.value}%` }}
                >
                  {/* Tooltip on hover */}
                  <div className="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-[#181919] text-white px-1.5 py-0.5 rounded shadow z-20 whitespace-nowrap">
                    {item.value}% completed
                  </div>
                </div>
              ))}
            </div>

            {/* Axis Labels */}
            <div className="flex justify-between mt-2 text-xs font-semibold text-[#444748] px-2 font-sans">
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
            <div className="bg-[#ffffff] rounded-lg p-6 ink-border paper-shadow">
              <h2 className="text-2xl font-serif font-medium text-[#181919] mb-4">
                Focus Distribution
              </h2>
              <div className="space-y-4">
                {metrics.focusDistribution.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-semibold text-[#181919] mb-1 font-sans">
                      <span>{item.category}</span>
                      <span>{item.percentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#efeeea] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.colorClass || 'bg-[#181919]'}`}
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Summary Narrative */}
            <div className="bg-[#f4f4f0] rounded-lg p-6 ink-border paper-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#e3e2df] rounded-bl-full opacity-30 pointer-events-none"></div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-2xl font-serif font-medium text-[#181919]">
                    Weekly Summary
                  </h2>
                  <button
                    onClick={handleGenerateSummary}
                    disabled={isAiGenerating}
                    className="text-xs text-[#5c614d] hover:text-[#181919] font-medium flex items-center gap-1 bg-[#e0e5cc]/50 px-2 py-0.5 rounded border border-[#c4c9b1] transition-colors"
                    title="Generate insights summary"
                  >
                    <Sparkles size={12} className={isAiGenerating ? 'animate-spin' : ''} />
                    <span>{isAiGenerating ? 'Analyzing...' : 'Refresh AI'}</span>
                  </button>
                </div>

                <p className="text-sm font-sans text-[#444748] leading-relaxed">
                  {summaryToDisplay}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#c4c7c7]/20 flex items-center justify-between text-[11px] text-[#747878]">
                <span>Updated today at 11:00 AM</span>
                <span className="font-semibold text-[#181919]">Tactile Analytics Engine</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
