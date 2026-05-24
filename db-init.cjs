const { Client } = require('pg');
require('dotenv').config();

const connectionString = process.env.SUPABASE_SQL_ENDPOINT;

if (!connectionString) {
  console.error("Missing SUPABASE_SQL_ENDPOINT in .env file");
  process.exit(1);
}

const client = new Client({
  connectionString,
});

const initDb = async () => {
  try {
    await client.connect();
    console.log("Connected to Supabase PostgreSQL database.");

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS notes (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES auth.users NOT NULL,
          title TEXT NOT NULL,
          content TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );

      ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

      DROP POLICY IF EXISTS "Users can view their own notes." ON notes;
      CREATE POLICY "Users can view their own notes." ON notes FOR SELECT USING (auth.uid() = user_id);

      DROP POLICY IF EXISTS "Users can insert their own notes." ON notes;
      CREATE POLICY "Users can insert their own notes." ON notes FOR INSERT WITH CHECK (auth.uid() = user_id);

      DROP POLICY IF EXISTS "Users can update their own notes." ON notes;
      CREATE POLICY "Users can update their own notes." ON notes FOR UPDATE USING (auth.uid() = user_id);

      DROP POLICY IF EXISTS "Users can delete their own notes." ON notes;
      CREATE POLICY "Users can delete their own notes." ON notes FOR DELETE USING (auth.uid() = user_id);
    `;

    await client.query(createTableQuery);
    console.log("Notes table and RLS policies created successfully.");

  } catch (error) {
    console.error("Error initializing database:", error);
  } finally {
    await client.end();
  }
};

initDb();
