'use client';

import { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus } from '@/types/task';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

// Demo data for when Supabase is not configured
const DEMO_TASKS: Task[] = [
    {
        id: '1',
        title: 'Diseñar mockups de UI',
        description: 'Crear wireframes y mockups para la nueva interfaz de usuario',
        status: 'todo',
        label: 'Diseño',
        label_color: '#8B5CF6',
        due_date: new Date(Date.now() + 86400000 * 3).toISOString(),
        position: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '2',
        title: 'Implementar autenticación',
        description: 'Configurar sistema de login con OAuth',
        status: 'todo',
        label: 'Backend',
        label_color: '#06B6D4',
        due_date: new Date(Date.now() + 86400000 * 5).toISOString(),
        position: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '3',
        title: 'Configurar base de datos',
        description: 'Crear tablas y relaciones en Supabase',
        status: 'in_progress',
        label: 'Backend',
        label_color: '#06B6D4',
        due_date: new Date(Date.now() + 86400000 * 2).toISOString(),
        position: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '4',
        title: 'Revisar documentación',
        description: 'Actualizar README y documentación del proyecto',
        status: 'in_progress',
        label: 'Docs',
        label_color: '#EC4899',
        due_date: new Date(Date.now() + 86400000).toISOString(),
        position: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '5',
        title: 'Setup inicial del proyecto',
        description: 'Configurar Next.js con TypeScript y Tailwind',
        status: 'completed',
        label: 'Setup',
        label_color: '#10B981',
        due_date: null,
        position: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export function useTasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch tasks
    const fetchTasks = useCallback(async () => {
        if (!isSupabaseConfigured || !supabase) {
            // Use demo data when Supabase is not configured
            setTasks(DEMO_TASKS);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .order('position', { ascending: true });

            if (error) throw error;
            setTasks(data || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error fetching tasks');
            // Fallback to demo data on error
            setTasks(DEMO_TASKS);
        } finally {
            setLoading(false);
        }
    }, []);

    // Create task
    const createTask = async (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
        if (!isSupabaseConfigured || !supabase) {
            const newTask: Task = {
                ...task,
                id: crypto.randomUUID(),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
            setTasks((prev) => [...prev, newTask]);
            return newTask;
        }

        try {
            const { data, error } = await supabase
                .from('tasks')
                .insert([task])
                .select()
                .single();

            if (error) throw error;
            setTasks((prev) => [...prev, data]);
            return data;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error creating task');
            throw err;
        }
    };

    // Update task
    const updateTask = async (id: string, updates: Partial<Task>) => {
        if (!isSupabaseConfigured || !supabase) {
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id
                        ? { ...task, ...updates, updated_at: new Date().toISOString() }
                        : task
                )
            );
            return;
        }

        try {
            const { error } = await supabase
                .from('tasks')
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq('id', id);

            if (error) throw error;
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id
                        ? { ...task, ...updates, updated_at: new Date().toISOString() }
                        : task
                )
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error updating task');
            throw err;
        }
    };

    // Delete task
    const deleteTask = async (id: string) => {
        if (!isSupabaseConfigured || !supabase) {
            setTasks((prev) => prev.filter((task) => task.id !== id));
            return;
        }

        try {
            const { error } = await supabase.from('tasks').delete().eq('id', id);
            if (error) throw error;
            setTasks((prev) => prev.filter((task) => task.id !== id));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting task');
            throw err;
        }
    };

    // Move task to new status
    const moveTask = async (
        taskId: string,
        newStatus: TaskStatus,
        newPosition: number
    ): Promise<boolean> => {
        const task = tasks.find((t) => t.id === taskId);
        const wasCompleted = task?.status === 'completed';
        const isNowCompleted = newStatus === 'completed';
        const shouldCelebrate = !wasCompleted && isNowCompleted;

        if (!isSupabaseConfigured || !supabase) {
            setTasks((prev) =>
                prev.map((t) =>
                    t.id === taskId
                        ? { ...t, status: newStatus, position: newPosition, updated_at: new Date().toISOString() }
                        : t
                )
            );
            return shouldCelebrate;
        }

        try {
            const { error } = await supabase
                .from('tasks')
                .update({
                    status: newStatus,
                    position: newPosition,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', taskId);

            if (error) throw error;

            setTasks((prev) =>
                prev.map((t) =>
                    t.id === taskId
                        ? { ...t, status: newStatus, position: newPosition, updated_at: new Date().toISOString() }
                        : t
                )
            );

            return shouldCelebrate;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error moving task');
            throw err;
        }
    };

    // Get tasks by status
    const getTasksByStatus = (status: TaskStatus) => {
        return tasks.filter((task) => task.status === status).sort((a, b) => a.position - b.position);
    };

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    return {
        tasks,
        loading,
        error,
        createTask,
        updateTask,
        deleteTask,
        moveTask,
        getTasksByStatus,
        refetch: fetchTasks,
        isSupabaseConfigured,
    };
}
