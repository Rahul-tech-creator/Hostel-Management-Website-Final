-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create Rooms Table
CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL,
  floor TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 4,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_rooms_updated_at
BEFORE UPDATE ON rooms
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create Students Table
CREATE TABLE students (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  course TEXT NOT NULL,
  college TEXT NOT NULL,
  room_id TEXT REFERENCES rooms(id) ON DELETE SET NULL,
  floor TEXT NOT NULL,
  govt_id TEXT NOT NULL,
  avatar TEXT NOT NULL,
  guardian_name TEXT,
  emergency_contact TEXT,
  fee_total NUMERIC NOT NULL,
  fee_paid NUMERIC NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fee_status TEXT NOT NULL CHECK (fee_status IN ('paid', 'pending', 'overdue')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_room_id ON students(room_id);
CREATE INDEX idx_students_status ON students(status);

CREATE TRIGGER update_students_updated_at
BEFORE UPDATE ON students
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create Activities Table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('primary', 'success', 'warning', 'danger')),
  title TEXT NOT NULL,
  desc_text TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_timestamp ON activities(timestamp DESC);

-- Create Notifications Table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_timestamp ON notifications(timestamp DESC);

-- Create Settings Table
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_settings_updated_at
BEFORE UPDATE ON settings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create Policies for Authenticated Users
-- We want authenticated users to be able to read and write to all tables
CREATE POLICY "Enable read access for authenticated users" ON rooms FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON rooms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON rooms FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON rooms FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON students FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON students FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON students FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON students FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON activities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON activities FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON activities FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON activities FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON notifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON notifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON notifications FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON notifications FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON settings FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON settings FOR DELETE TO authenticated USING (true);
