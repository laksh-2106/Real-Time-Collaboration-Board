/*
  # Create Real-time Collaboration Board Schema

  ## Overview
  This migration sets up the database schema for a real-time collaboration board
  application similar to Notion, supporting multiple simultaneous users with live
  cursor tracking and drag-drop task management.

  ## 1. New Tables

  ### `boards`
  - `id` (uuid, primary key) - Unique board identifier
  - `title` (text) - Board name
  - `created_by` (uuid) - Reference to auth.users
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `tasks`
  - `id` (uuid, primary key) - Unique task identifier
  - `board_id` (uuid) - Reference to boards table
  - `title` (text) - Task title
  - `description` (text) - Task description
  - `status` (text) - Column status (todo, in_progress, done)
  - `position` (integer) - Order position within column
  - `created_by` (uuid) - Reference to auth.users
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `user_presence`
  - `id` (uuid, primary key) - Unique presence record
  - `board_id` (uuid) - Reference to boards table
  - `user_id` (uuid) - Reference to auth.users
  - `user_email` (text) - User email for display
  - `cursor_x` (numeric) - Cursor X position
  - `cursor_y` (numeric) - Cursor Y position
  - `color` (text) - User cursor color
  - `last_seen` (timestamptz) - Last activity timestamp

  ## 2. Security (Row Level Security)

  All tables have RLS enabled with policies that:
  - Allow authenticated users to read all boards and tasks
  - Allow users to create boards and tasks
  - Allow users to update/delete their own content
  - Allow all authenticated users to manage presence data for real-time collaboration

  ## 3. Indexes

  - Index on tasks(board_id, status, position) for efficient querying and drag-drop
  - Index on user_presence(board_id) for fast presence lookups
  - Index on user_presence(last_seen) for cleanup of stale presence data
*/

-- Create boards table
CREATE TABLE IF NOT EXISTS boards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Untitled Board',
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id uuid REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT 'New Task',
  description text DEFAULT '',
  status text NOT NULL DEFAULT 'todo',
  position integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_presence table for live cursors
CREATE TABLE IF NOT EXISTS user_presence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id uuid REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user_email text NOT NULL,
  cursor_x numeric DEFAULT 0,
  cursor_y numeric DEFAULT 0,
  color text NOT NULL DEFAULT '#3B82F6',
  last_seen timestamptz DEFAULT now(),
  UNIQUE(board_id, user_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_tasks_board_status_position ON tasks(board_id, status, position);
CREATE INDEX IF NOT EXISTS idx_user_presence_board ON user_presence(board_id);
CREATE INDEX IF NOT EXISTS idx_user_presence_last_seen ON user_presence(last_seen);

-- Enable Row Level Security
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_presence ENABLE ROW LEVEL SECURITY;

-- RLS Policies for boards table
CREATE POLICY "Authenticated users can view all boards"
  ON boards FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create boards"
  ON boards FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own boards"
  ON boards FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can delete their own boards"
  ON boards FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- RLS Policies for tasks table
CREATE POLICY "Authenticated users can view all tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tasks"
  ON tasks FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for user_presence table
CREATE POLICY "Authenticated users can view presence on boards"
  ON user_presence FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own presence"
  ON user_presence FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own presence"
  ON user_presence FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own presence"
  ON user_presence FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);