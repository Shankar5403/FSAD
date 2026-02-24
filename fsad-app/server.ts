import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("prolink.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT CHECK(role IN ('admin', 'professional', 'user', 'support')),
    status TEXT DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    bio TEXT,
    category TEXT,
    skills TEXT,
    hourly_rate REAL,
    location TEXT,
    rating REAL DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    portfolio TEXT, -- JSON string
    is_approved INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    professional_id INTEGER,
    name TEXT,
    description TEXT,
    price REAL,
    FOREIGN KEY(professional_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    professional_id INTEGER,
    service_id INTEGER,
    status TEXT CHECK(status IN ('pending', 'accepted', 'rejected', 'completed', 'paid')),
    booking_date TEXT,
    total_price REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(professional_id) REFERENCES users(id),
    FOREIGN KEY(service_id) REFERENCES services(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER,
    receiver_id INTEGER,
    content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(sender_id) REFERENCES users(id),
    FOREIGN KEY(receiver_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    subject TEXT,
    description TEXT,
    status TEXT CHECK(status IN ('open', 'in_progress', 'resolved')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER UNIQUE,
    user_id INTEGER,
    professional_id INTEGER,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(booking_id) REFERENCES bookings(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(professional_id) REFERENCES users(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (email, password, name, role, status) VALUES (?, ?, ?, ?, ?)");
  insertUser.run("admin@prolink.com", "admin123", "System Admin", "admin", "active");
  insertUser.run("support@prolink.com", "support123", "Support Agent", "support", "active");
  
  const profId = insertUser.run("jane@pro.com", "prof123", "Jane Doe", "professional", "active").lastInsertRowid;
  db.prepare("INSERT INTO profiles (user_id, bio, category, skills, hourly_rate, location, rating, review_count, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(profId, "Expert Web Developer with 10 years experience.", "Technology", "React, Node.js, TypeScript", 85, "San Francisco", 4.9, 12, 1);
  
  db.prepare("INSERT INTO services (professional_id, name, description, price) VALUES (?, ?, ?, ?)")
    .run(profId, "Full Stack Development", "Complete web application development", 500);

  const userId = insertUser.run("bob@user.com", "user123", "Bob Smith", "user", "active").lastInsertRowid;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Mock
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Search Professionals
  app.get("/api/professionals", (req, res) => {
    const { category, location, minRating } = req.query;
    let query = `
      SELECT u.id, u.name, p.bio, p.category, p.skills, p.hourly_rate, p.location, p.rating, p.review_count, p.is_approved
      FROM users u
      JOIN profiles p ON u.id = p.user_id
      WHERE u.role = 'professional' AND p.is_approved = 1
    `;
    const params: any[] = [];
    if (category) {
      query += " AND p.category = ?";
      params.push(category);
    }
    if (location) {
      query += " AND p.location LIKE ?";
      params.push(`%${location}%`);
    }
    if (minRating) {
      query += " AND p.rating >= ?";
      params.push(minRating);
    }
    const results = db.prepare(query).all(...params);
    res.json(results);
  });

  // Get Professional Profile
  app.get("/api/professionals/:id", (req, res) => {
    const user = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(req.params.id) as any;
    const profile = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(req.params.id) as any;
    const services = db.prepare("SELECT * FROM services WHERE professional_id = ?").all(req.params.id);
    const reviews = db.prepare(`
      SELECT r.*, u.name as reviewer_name 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.professional_id = ?
    `).all(req.params.id);
    
    res.json({ ...user, profile, services, reviews });
  });

  // Bookings
  app.post("/api/bookings", (req, res) => {
    const { user_id, professional_id, service_id, booking_date, total_price } = req.body;
    const result = db.prepare(`
      INSERT INTO bookings (user_id, professional_id, service_id, status, booking_date, total_price)
      VALUES (?, ?, ?, 'pending', ?, ?)
    `).run(user_id, professional_id, service_id, booking_date, total_price);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/bookings/user/:id", (req, res) => {
    const bookings = db.prepare(`
      SELECT b.*, u.name as professional_name, s.name as service_name
      FROM bookings b
      JOIN users u ON b.professional_id = u.id
      JOIN services s ON b.service_id = s.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `).all(req.params.id);
    res.json(bookings);
  });

  app.get("/api/bookings/professional/:id", (req, res) => {
    const bookings = db.prepare(`
      SELECT b.*, u.name as user_name, s.name as service_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      WHERE b.professional_id = ?
      ORDER BY b.created_at DESC
    `).all(req.params.id);
    res.json(bookings);
  });

  app.patch("/api/bookings/:id", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE bookings SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Reviews
  app.post("/api/reviews", (req, res) => {
    const { booking_id, user_id, professional_id, rating, comment } = req.body;
    db.prepare(`
      INSERT INTO reviews (booking_id, user_id, professional_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(booking_id, user_id, professional_id, rating, comment);
    
    // Update professional rating
    const stats = db.prepare(`
      SELECT AVG(rating) as avg_rating, COUNT(*) as count 
      FROM reviews 
      WHERE professional_id = ?
    `).get(professional_id) as any;
    
    db.prepare("UPDATE profiles SET rating = ?, review_count = ? WHERE user_id = ?")
      .run(stats.avg_rating, stats.count, professional_id);
      
    res.json({ success: true });
  });

  // Messaging
  app.get("/api/messages/:userId/:otherId", (req, res) => {
    const messages = db.prepare(`
      SELECT * FROM messages 
      WHERE (sender_id = ? AND receiver_id = ?) 
         OR (sender_id = ? AND receiver_id = ?)
      ORDER BY timestamp ASC
    `).all(req.params.userId, req.params.otherId, req.params.otherId, req.params.userId);
    res.json(messages);
  });

  app.post("/api/messages", (req, res) => {
    const { sender_id, receiver_id, content } = req.body;
    db.prepare("INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)")
      .run(sender_id, receiver_id, content);
    res.json({ success: true });
  });

  // Admin
  app.get("/api/admin/pending-professionals", (req, res) => {
    const pending = db.prepare(`
      SELECT u.id, u.name, u.email, p.category, p.location
      FROM users u
      JOIN profiles p ON u.id = p.user_id
      WHERE u.role = 'professional' AND p.is_approved = 0
    `).all();
    res.json(pending);
  });

  app.post("/api/admin/approve-professional", (req, res) => {
    const { user_id, approved } = req.body;
    db.prepare("UPDATE profiles SET is_approved = ? WHERE user_id = ?")
      .run(approved ? 1 : -1, user_id);
    res.json({ success: true });
  });

  // Support
  app.get("/api/support/tickets", (req, res) => {
    const tickets = db.prepare(`
      SELECT t.*, u.name as user_name
      FROM tickets t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
    `).all();
    res.json(tickets);
  });

  app.post("/api/support/tickets", (req, res) => {
    const { user_id, subject, description } = req.body;
    db.prepare("INSERT INTO tickets (user_id, subject, description, status) VALUES (?, ?, ?, 'open')")
      .run(user_id, subject, description);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
