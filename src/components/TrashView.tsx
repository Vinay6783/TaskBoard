import React from 'react';
import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import { Task } from '../types';

interface TrashViewProps {
  tasks: Task[];
  onRestoreTask: (taskId: string) => void;
  onPermanentDelete: (taskId: string) => void;
  onEmptyTrash: () => void;
}

export const TrashView: React.FC<TrashViewProps> = ({
  tasks,
  onRestoreTask,
  onPermanentDelete,
  onEmptyTrash,
}) => {
  const trashedTasks = tasks.filter((t) => t.trashed);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Trash
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Discarded task slips. Permanently delete or restore items as needed.
          </p>
        </div>

        {trashedTasks.length > 0 && (
          <button
            onClick={onEmptyTrash}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Trash2 size={14} /> Empty Trash
          </button>
        )}
      </div>

      {trashedTasks.length === 0 ? (
        <div className="bg-white rounded-xl p-12 border border-slate-200 shadow-xs text-center space-y-3">
          <Trash2 size={36} className="mx-auto text-slate-400" />
          <h3 className="font-bold text-base text-slate-900">
            Trash is empty
          </h3>
          <p className="text-xs text-[#444748] max-w-sm mx-auto">
            Deleted tasks appear here before being permanently removed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trashedTasks.map((task) => (
            <div
              key={task.id}
              className="bg-[#ffffff] rounded-lg p-5 ink-border paper-shadow flex flex-col justify-between space-y-3 opacity-90"
            >
              <div>
                <span className="text-[10px] font-semibold bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded">
                  Trashed
                </span>
                <h4 className="font-serif font-semibold text-base text-[#181919] mt-2">
                  {task.title}
                </h4>
                {task.description && (
                  <p className="text-xs text-[#444748] line-clamp-2 mt-1 font-sans">
                    {task.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#c4c7c7]/20">
                <button
                  onClick={() => onRestoreTask(task.id)}
                  className="px-2.5 py-1 rounded bg-[#efeeea] hover:bg-[#e3e2df] text-[#181919] text-xs font-semibold flex items-center gap-1 ink-border"
                >
                  <RotateCcw size={12} /> Restore
                </button>
                <button
                  onClick={() => onPermanentDelete(task.id)}
                  className="px-2 py-1 rounded text-[#ba1a1a] hover:bg-[#ffdad6] text-xs font-medium"
                >
                  Delete Forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
