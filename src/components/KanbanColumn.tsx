'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, Column, TaskStatus } from '@/types/task';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';

interface KanbanColumnProps {
    column: Column;
    tasks: Task[];
    onAddTask: (status: TaskStatus) => void;
    onDeleteTask: (id: string) => void;
}

export function KanbanColumn({ column, tasks, onAddTask, onDeleteTask }: KanbanColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
    });

    return (
        <div
            className={`
        flex flex-col h-full min-h-[300px] md:min-h-[500px]
        bg-white/[0.02] backdrop-blur-xl
        border border-white/10 rounded-2xl
        transition-all duration-300
        ${isOver ? 'border-purple-500/50 bg-purple-500/5 scale-[1.02]' : ''}
      `}
        >
            {/* Column Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div
                        className="w-3 h-3 rounded-full"
                        style={{
                            backgroundColor: column.color,
                            boxShadow: `0 0 12px ${column.color}60`,
                        }}
                    />
                    <h2 className="text-sm font-semibold text-white/90">{column.title}</h2>
                    <span className="ml-1 px-2 py-0.5 text-xs font-medium text-zinc-400 bg-white/5 rounded-full">
                        {tasks.length}
                    </span>
                </div>
                <button
                    onClick={() => onAddTask(column.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10
            transition-all duration-200"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Tasks Container */}
            <div
                ref={setNodeRef}
                className="flex-1 p-3 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
            >
                <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-3">
                        {tasks.map((task) => (
                            <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
                        ))}
                    </div>
                </SortableContext>

                {/* Empty State */}
                {tasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-32 text-center">
                        <p className="text-xs text-zinc-500">No hay tareas</p>
                        <button
                            onClick={() => onAddTask(column.id)}
                            className="mt-2 text-xs text-purple-400 hover:text-purple-300 transition-colors"
                        >
                            + Agregar tarea
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
