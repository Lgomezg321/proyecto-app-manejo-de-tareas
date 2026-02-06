'use client';

import { useState } from 'react';
import { TaskStatus, LABEL_COLORS } from '@/types/task';
import { X, Tag, Calendar, AlignLeft } from 'lucide-react';

interface AddTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (task: {
        title: string;
        description: string | null;
        status: TaskStatus;
        label: string | null;
        label_color: string;
        due_date: string | null;
        position: number;
    }) => void;
    initialStatus: TaskStatus;
}

export function AddTaskModal({ isOpen, onClose, onSubmit, initialStatus }: AddTaskModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [label, setLabel] = useState('');
    const [labelColor, setLabelColor] = useState(LABEL_COLORS[0]);
    const [dueDate, setDueDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        onSubmit({
            title: title.trim(),
            description: description.trim() || null,
            status: initialStatus,
            label: label.trim() || null,
            label_color: labelColor,
            due_date: dueDate ? new Date(dueDate).toISOString() : null,
            position: Date.now(),
        });

        // Reset form
        setTitle('');
        setDescription('');
        setLabel('');
        setLabelColor(LABEL_COLORS[0]);
        setDueDate('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md mx-4 bg-[#12121A]/95 backdrop-blur-xl
        border border-white/10 rounded-2xl shadow-2xl shadow-purple-500/10
        animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/5">
                    <h2 className="text-lg font-semibold text-white">Nueva Tarea</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10
              transition-all duration-200"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-5 space-y-5">
                    {/* Title */}
                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-2">
                            Título *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="¿Qué necesitas hacer?"
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl
                text-white placeholder-zinc-500
                focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50
                transition-all duration-200"
                            autoFocus
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
                            <AlignLeft className="w-3.5 h-3.5" />
                            Descripción
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Añade más detalles..."
                            rows={3}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl
                text-white placeholder-zinc-500 resize-none
                focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50
                transition-all duration-200"
                        />
                    </div>

                    {/* Label */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
                            <Tag className="w-3.5 h-3.5" />
                            Etiqueta
                        </label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={label}
                                onChange={(e) => setLabel(e.target.value)}
                                placeholder="Ej: Frontend, Bug..."
                                className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl
                  text-white placeholder-zinc-500 text-sm
                  focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50
                  transition-all duration-200"
                            />
                            <div className="flex gap-1.5">
                                {LABEL_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setLabelColor(color)}
                                        className={`w-8 h-8 rounded-lg transition-all duration-200 ${labelColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#12121A]' : ''
                                            }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
                            <Calendar className="w-3.5 h-3.5" />
                            Fecha límite
                        </label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl
                text-white text-sm
                focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50
                transition-all duration-200
                [color-scheme:dark]"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl
                text-zinc-300 font-medium
                hover:bg-white/10 transition-all duration-200"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={!title.trim()}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500
                rounded-xl text-white font-medium
                hover:shadow-lg hover:shadow-purple-500/25
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200"
                        >
                            Crear Tarea
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
