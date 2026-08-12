import React from 'react';
import { Archive, RotateCcw, Trash2, Calendar, Tag } from 'lucide-react';
import { Task } from '../types';

interface ArchiveViewProps {
  tasks: Task[];
  onRestoreTask: (taskId: string) => void;
  onTrashTask: (taskId: string) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  tasks,
  onRestoreTask,
  onTrashTask,
}) => {
  const archivedTasks = tasks.filter((t) => t.archived && !t.trashed);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-serif font-medium text-[#181919] tracking-tight">
          Archived Tasks
        </h1>
        <p className="text-sm font-sans text-[#444748] mt-0.5">
          Historical record of completed intentions and retired focus slips.
        </p>
      </div>

      {archivedTasks.length === 0 ? (
        <div className="bg-[#ffffff] rounded-lg p-12 ink-border paper-shadow text-center space-y-3">
          <Archive size={40} className="mx-auto text-[#747878]" />
          <h3 className="font-serif font-semibold text-lg text-[#181919]">
            Archive is empty
          </h3>
          <p className="text-xs text-[#444748] max-w-sm mx-auto">
            When you complete or retire tasks, archive them to keep your active board clean while preserving historical logs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {archivedTasks.map((task) => (
            <div
              key={task.id}
              className="bg-[#ffffff] rounded-lg p-5 ink-border paper-shadow flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold bg-[#efeeea] text-[#444748] px-2 py-0.5 rounded">
                    {task.category}
                  </span>
                  <span className="text-xs text-[#747878] font-mono">
                    {task.dueDate || 'No date'}
                  </span>
                </div>
                <h4 className="font-serif font-semibold text-base text-[#181919]">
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
                  onClick={() => onTrashTask(task.id)}
                  className="px-2 py-1 rounded text-[#ba1a1a] hover:bg-[#ffdad6] text-xs font-medium"
                >
                  <Trash2 size={12} /> Move to Trash
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
