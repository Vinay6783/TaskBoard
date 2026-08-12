import React, { useRef } from 'react';
import { X, Download, Upload, RotateCcw, Settings, ShieldCheck } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetData: () => void;
  onExportData: () => void;
  onImportData: (jsonStr: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onResetData,
  onExportData,
  onImportData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onImportData(content);
        onClose();
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-slate-800" />
            <h3 className="text-base font-bold text-slate-900">
              Settings & Data Backup
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Data Backup & Restore */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#444748] uppercase tracking-wider">
              Data Management
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onExportData}
                className="p-3 bg-[#f4f4f0] hover:bg-[#e9e8e4] rounded ink-border flex flex-col items-center text-center gap-1.5 transition-colors"
              >
                <Download size={18} className="text-[#181919]" />
                <span className="text-xs font-semibold text-[#181919]">Export JSON</span>
                <span className="text-[10px] text-[#747878]">Download backup</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 bg-[#f4f4f0] hover:bg-[#e9e8e4] rounded ink-border flex flex-col items-center text-center gap-1.5 transition-colors"
              >
                <Upload size={18} className="text-[#181919]" />
                <span className="text-xs font-semibold text-[#181919]">Import JSON</span>
                <span className="text-[10px] text-[#747878]">Restore from backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Reset Demo Data */}
          <div className="pt-4 border-t border-[#c4c7c7]/30 space-y-2">
            <h4 className="text-xs font-semibold text-[#ba1a1a] uppercase tracking-wider">
              Reset Application State
            </h4>
            <p className="text-xs text-[#444748]">
              Restores default demo tasks, columns, daily schedule, and consistency statistics.
            </p>
            <button
              onClick={() => {
                if (window.confirm('Reset all tasks and planner schedule to initial demo state?')) {
                  onResetData();
                  onClose();
                }
              }}
              className="w-full py-2 bg-[#ffdad6] hover:bg-[#f4ba9c] text-[#93000a] text-xs font-semibold rounded transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> Reset Demo Data
            </button>
          </div>

          {/* Local Persistence badge */}
          <div className="pt-3 flex items-center gap-2 text-[11px] text-[#747878] bg-[#f4f4f0] p-2.5 rounded ink-border">
            <ShieldCheck size={16} className="text-[#5c614d] shrink-0" />
            <span>All tasks and daily planner blocks auto-save instantly to browser local storage.</span>
          </div>
        </div>

        <div className="p-4 bg-[#faf9f5] border-t border-[#c4c7c7]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#2d2d2d] text-white text-xs font-semibold rounded hover:bg-[#181919]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
