import type Database from "better-sqlite3";

export function initializeSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS businesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      mrr REAL NOT NULL,
      mrr_change_pct REAL NOT NULL,
      active_users INTEGER NOT NULL,
      signups_this_week INTEGER NOT NULL,
      signups_last_week INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      subject TEXT NOT NULL,
      sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
      theme TEXT NOT NULL,
      FOREIGN KEY (business_id) REFERENCES businesses(id)
    );

    CREATE TABLE IF NOT EXISTS marketing_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      posted_at TEXT NOT NULL,
      channel TEXT NOT NULL CHECK (channel IN ('instagram', 'twitter', 'email')),
      content_summary TEXT NOT NULL,
      clicks INTEGER NOT NULL,
      signups_attributed INTEGER NOT NULL,
      FOREIGN KEY (business_id) REFERENCES businesses(id)
    );

    CREATE TABLE IF NOT EXISTS decisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      outcome TEXT,
      status TEXT NOT NULL CHECK (status IN ('pending', 'evaluated')),
      FOREIGN KEY (business_id) REFERENCES businesses(id)
    );
  `);
}
