'use client';

import { useState, useCallback } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Task, TaskStatus, COLUMNS } from '@/types/task';
import { useTasks } from '@/hooks/useTasks';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { AddTaskModal } from './AddTaskModal';
import { ConfettiCelebration } from './ConfettiCelebration';
import { Loader2, Sparkles, Database, AlertCircle } from 'lucide-react';

export function KanbanBoard() {
    const {
        tasks,
        loading,
        error,
        createTask,
        deleteTask,
        moveTask,
        getTasksByStatus,
        isSupabaseConfigured,
    } = useTasks();

    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalInitialStatus, setModalInitialStatus] = useState<TaskStatus>('todo');
    const [showConfetti, setShowConfetti] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const task = tasks.find((t) => t.id === active.id);
        if (task) {
            setActiveTask(task);
        }
    };

    const handleDragOver = (event: DragOverEvent) => {
        // Handle drag over for visual feedback
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const taskId = active.id as string;
        const overId = over.id as string;

        // Check if dropped on a column
        const targetColumn = COLUMNS.find((col) => col.id === overId);
        if (targetColumn) {
            const task = tasks.find((t) => t.id === taskId);
            if (task && task.status !== targetColumn.id) {
                const shouldCelebrate = await moveTask(taskId, targetColumn.id, Date.now());
                if (shouldCelebrate) {
                    setShowConfetti(true);
                }
            }
        }
    };

    const handleAddTask = useCallback((status: TaskStatus) => {
        setModalInitialStatus(status);
        setIsModalOpen(true);
    }, []);

    const handleCreateTask = async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
        await createTask(taskData);
    };

    const handleDeleteTask = async (id: string) => {
        await deleteTask(id);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                <p className="text-zinc-400">Cargando tareas...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0A0F]">
            {/* Header */}
            <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0A0A0F]/80 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 md:gap-3">
                            <div className="p-1.5 md:p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg md:rounded-xl">
                                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                    VibeFlow
                                </h1>
                                <p className="text-[10px] md:text-xs text-zinc-500">Kanban Board</p>
                            </div>
                        </div>

                        {/* Status Badge */}
                        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium
              ${isSupabaseConfigured
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                        >
                            {isSupabaseConfigured ? (
                                <>
                                    <Database className="w-3.5 h-3.5" />
                                    Conectado a Supabase
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Modo Demo
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Error Banner */}
            {error && (
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
                    <div className="flex items-center gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                </div>
            )}

            {/* Kanban Board */}
            <main className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-8 pb-24 md:pb-8">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                        {COLUMNS.map((column) => (
                            <KanbanColumn
                                key={column.id}
                                column={column}
                                tasks={getTasksByStatus(column.id)}
                                onAddTask={handleAddTask}
                                onDeleteTask={handleDeleteTask}
                            />
                        ))}
                    </div>

                    {/* Drag Overlay */}
                    <DragOverlay>
                        {activeTask ? (
                            <div className="rotate-3 scale-105">
                                <TaskCard task={activeTask} onDelete={() => { }} />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </main>

            {/* Add Task Modal */}
            <AddTaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateTask}
                initialStatus={modalInitialStatus}
            />

            {/* Confetti Celebration */}
            <ConfettiCelebration
                trigger={showConfetti}
                onComplete={() => setShowConfetti(false)}
            />
        </div>
    );
}
