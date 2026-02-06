-- VibeFlow Kanban Board - Database Schema
-- Run this SQL in your Supabase Dashboard SQL Editor
-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
    label TEXT,
    label_color TEXT DEFAULT '#8B5CF6',
    due_date TIMESTAMP WITH TIME ZONE,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
-- Policy: Allow all operations (for demo purposes)
-- In production, you should restrict this based on user authentication
CREATE POLICY "Allow all operations" ON tasks FOR ALL USING (true);
-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_position ON tasks(position);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;
-- Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at BEFORE
UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- Insert some sample data (optional)
INSERT INTO tasks (
        title,
        description,
        status,
        label,
        label_color,
        due_date,
        position
    )
VALUES (
        'Diseñar mockups de UI',
        'Crear wireframes y mockups para la nueva interfaz de usuario',
        'todo',
        'Diseño',
        '#8B5CF6',
        NOW() + INTERVAL '3 days',
        0
    ),
    (
        'Implementar autenticación',
        'Configurar sistema de login con OAuth',
        'todo',
        'Backend',
        '#06B6D4',
        NOW() + INTERVAL '5 days',
        1
    ),
    (
        'Configurar base de datos',
        'Crear tablas y relaciones en Supabase',
        'in_progress',
        'Backend',
        '#06B6D4',
        NOW() + INTERVAL '2 days',
        0
    ),
    (
        'Revisar documentación',
        'Actualizar README y documentación del proyecto',
        'in_progress',
        'Docs',
        '#EC4899',
        NOW() + INTERVAL '1 day',
        1
    ),
    (
        'Setup inicial del proyecto',
        'Configurar Next.js con TypeScript y Tailwind',
        'completed',
        'Setup',
        '#10B981',
        NULL,
        0
    );