'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/types/task';
import { Calendar, GripVertical, Trash2 } from 'lucide-react';

interface TaskCardProps {
    task: Task;
    onDelete: (id: string) => void;
}

export function TaskCard({ task, onDelete }: TaskCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    };

    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`
        group relative
        bg-white/[0.03] backdrop-blur-xl
        border border-white/10
        rounded-xl p-4
        cursor-grab active:cursor-grabbing
        transition-all duration-300 ease-out
        hover:bg-white/[0.06] hover:border-white/20
        hover:shadow-[0_8px_32px_rgba(139,92,246,0.15)]
        ${isDragging ? 'opacity-50 scale-105 shadow-2xl z-50' : ''}
      `}
            {...attributes}
            {...listeners}
        >
            {/* Drag Handle */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="w-4 h-4 text-zinc-500" />
            </div>

            {/* Label */}
            {task.label && (
                <div className="flex items-center gap-2 mb-3">
                    <span
                        className="px-2.5 py-0.5 text-xs font-medium rounded-full"
                        style={{
                            backgroundColor: `${task.label_color}20`,
                            color: task.label_color,
                            border: `1px solid ${task.label_color}40`,
                        }}
                    >
                        {task.label}
                    </span>
                </div>
            )}

            {/* Title */}
            <h3 className="text-sm font-medium text-white/90 mb-2 pr-6 line-clamp-2">
                {task.title}
            </h3>

            {/* Description */}
            {task.description && (
                <p className="text-xs text-zinc-400 mb-3 line-clamp-2">
                    {task.description}
                </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                {/* Due Date */}
                {task.due_date && (
                    <div
                        className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-red-400' : 'text-zinc-500'
                            }`}
                    >
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(task.due_date)}</span>
                    </div>
                )}

                {/* Delete Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(task.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg
            text-zinc-500 hover:text-red-400 hover:bg-red-400/10
            transition-all duration-200"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
