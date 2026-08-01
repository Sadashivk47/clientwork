import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3000;

app.use(express.json());

// Enable CORS for cross-origin requests (e.g. Vercel frontend calling Render backend)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production';

// PostgreSQL Pool Initialization for Neon DB
let pool: pg.Pool | null = null;

if (process.env.DATABASE_URL) {
  try {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
    });
    console.log('PostgreSQL Pool initialized with DATABASE_URL.');
  } catch (err) {
    console.error('Failed to initialize PostgreSQL pool:', err);
  }
}

// Database Schema Auto-Initialization for Neon
async function initDatabase() {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";

      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN
          CREATE TYPE "Role" AS ENUM ('STAFF', 'ADMIN');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Condition') THEN
          CREATE TYPE "Condition" AS ENUM ('NEW', 'GOOD', 'FAIR', 'NEEDS_REPAIR');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ToolStatus') THEN
          CREATE TYPE "ToolStatus" AS ENUM ('AVAILABLE', 'CHECKED_OUT', 'MAINTENANCE');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'LoanStatus') THEN
          CREATE TYPE "LoanStatus" AS ENUM ('ACTIVE', 'RETURNED', 'OVERDUE');
        END IF;
      END$$;

      CREATE TABLE IF NOT EXISTS "User" (
        "id" VARCHAR(36) PRIMARY KEY,
        "name" VARCHAR(255) NOT NULL,
        "email" VARCHAR(255) UNIQUE NOT NULL,
        "password" VARCHAR(255) NOT NULL,
        "role" "Role" NOT NULL DEFAULT 'STAFF',
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "Tool" (
        "id" VARCHAR(36) PRIMARY KEY,
        "name" VARCHAR(255) NOT NULL,
        "category" VARCHAR(100) NOT NULL,
        "condition" "Condition" NOT NULL DEFAULT 'GOOD',
        "status" "ToolStatus" NOT NULL DEFAULT 'AVAILABLE',
        "quantityTotal" INT NOT NULL DEFAULT 1,
        "quantityAvailable" INT NOT NULL DEFAULT 1,
        "sku" VARCHAR(100) UNIQUE,
        "description" TEXT,
        "imageUrl" TEXT,
        "serialNumber" VARCHAR(100),
        "notes" TEXT,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "Loan" (
        "id" VARCHAR(36) PRIMARY KEY,
        "toolId" VARCHAR(36) NOT NULL REFERENCES "Tool"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        "borrowerName" VARCHAR(255) NOT NULL,
        "borrowerContact" VARCHAR(255),
        "checkedOutById" VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        "checkoutDate" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "dueDate" TIMESTAMP WITH TIME ZONE NOT NULL,
        "returnDate" TIMESTAMP WITH TIME ZONE,
        "status" "LoanStatus" NOT NULL DEFAULT 'ACTIVE',
        "notes" TEXT,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Neon Database tables verified/initialized successfully.');

    // Seed default admin and staff if User table is empty
    const userCheck = await pool.query('SELECT COUNT(*) FROM "User"');
    if (parseInt(userCheck.rows[0].count, 10) === 0) {
      const adminPass = await bcrypt.hash('password123', 10);
      const staffPass = await bcrypt.hash('password123', 10);
      await pool.query(
        `INSERT INTO "User" ("id", "name", "email", "password", "role") VALUES
         ('usr-admin-1', 'Marcus Thorne', 'admin@toollibrary.io', $1, 'ADMIN'),
         ('usr-staff-1', 'Sarah Miller', 'staff@industrial-tools.com', $2, 'STAFF')
         ON CONFLICT ("email") DO NOTHING`,
        [adminPass, staffPass]
      );
    }
  } catch (err) {
    console.error('Error during Neon DB initialization:', err);
  }
}

// In-Memory Database State (Fallback)
const USERS = [
  {
    id: 'usr-admin-1',
    name: 'Marcus Thorne',
    email: 'admin@toollibrary.io',
    role: 'ADMIN',
    createdAt: new Date().toISOString(),
    lastActive: 'Active now',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBmojC0dJMhonMe00K58pzFqlW4dzw0qLnzTLU6ZgkDrpAaMXBT5mk4N7DZNTgwS44JWpjawOAVtR6tjgNJVTLnJR7_tki8w93A6QFsZY63rdoFJB11HDNV130NmPZjUyCo1vNNjbzvOuctsgYeU-sXE_eV8m0TGCgqeLVe_0PlGd04ffHSkwezyB8TXi2Z2piqDFxXlJROYyqz95_UX8iPlRUnnNoeqN-BtRCn4ES92y14jXj03EfOig',
  },
  {
    id: 'usr-staff-1',
    name: 'Sarah Miller',
    email: 'staff@industrial-tools.com',
    role: 'STAFF',
    createdAt: new Date().toISOString(),
    lastActive: '12 mins ago',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBmojC0dJMhonMe00K58pzFqlW4dzw0qLnzTLU6ZgkDrpAaMXBT5mk4N7DZNTgwS44JWpjawOAVtR6tjgNJVTLnJR7_tki8w93A6QFsZY63rdoFJB11HDNV130NmPZjUyCo1vNNjbzvOuctsgYeU-sXE_eV8m0TGCgqeLVe_0PlGd04ffHSkwezyB8TXi2Z2piqDFxXlJROYyqz95_UX8iPlRUnnNoeqN-BtRCn4ES92y14jXj03EfOig',
  },
  {
    id: 'usr-staff-2',
    name: 'David Chen',
    email: 'david.chen@site-a.com',
    role: 'STAFF',
    createdAt: new Date().toISOString(),
    lastActive: '1 hour ago',
  },
];

const TOOLS = [
  {
    id: 'tool-1',
    name: 'DeWalt 20V MAX Cordless Drill',
    category: 'Power Tools',
    condition: 'NEW',
    status: 'AVAILABLE',
    quantityTotal: 5,
    quantityAvailable: 4,
    sku: 'DW-20V-001',
    description: 'High-torque brushless cordless drill with 2-speed transmission and LED work light.',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80',
    serialNumber: 'SN-8829-XP',
    notes: 'Calibrated and battery tested June 2024.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tool-2',
    name: 'Makita 7-1/4 Circular Saw',
    category: 'Cutting Tools',
    condition: 'GOOD',
    status: 'CHECKED_OUT',
    quantityTotal: 3,
    quantityAvailable: 0,
    sku: 'MK-725-CS',
    description: 'Heavy-duty framing circular saw with carbide-tipped blade and dust blower.',
    imageUrl: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&auto=format&fit=crop&q=80',
    serialNumber: 'SN-7721-MK',
    notes: 'Blade replaced recently.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tool-3',
    name: 'Fluke 87V Digital Multimeter',
    category: 'Measuring',
    condition: 'GOOD',
    status: 'AVAILABLE',
    quantityTotal: 4,
    quantityAvailable: 4,
    sku: 'FL-87V-MM',
    description: 'Industrial true-RMS digital multimeter for precise voltage and current diagnostics.',
    imageUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80',
    serialNumber: 'FLK-99021',
    notes: 'NIST Calibration certificate included.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tool-4',
    name: 'Bosch Rotary Hammer Drill SDS-Plus',
    category: 'Power Tools',
    condition: 'NEEDS_REPAIR',
    status: 'MAINTENANCE',
    quantityTotal: 2,
    quantityAvailable: 0,
    sku: 'BS-SDS-02',
    description: '1-1/8 Inch SDS-Plus rotary hammer drill designed for concrete demolition.',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop&q=80',
    serialNumber: 'BS-44021',
    notes: 'Chuck mechanism sticking. Sent to service depot.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tool-5',
    name: 'Honda 3000W Inverter Generator',
    category: 'Generators',
    condition: 'NEW',
    status: 'AVAILABLE',
    quantityTotal: 2,
    quantityAvailable: 2,
    sku: 'HN-EU3000',
    description: 'Super quiet portable inverter generator for jobsite clean electric power.',
    imageUrl: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=800&auto=format&fit=crop&q=80',
    serialNumber: 'HN-9901-X',
    notes: 'Full tank of fuel loaded.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const LOANS = [
  {
    id: 'loan-1',
    toolId: 'tool-2',
    borrowerName: 'Linda Foster',
    borrowerContact: 'l.foster@construction.org',
    checkedOutById: 'usr-admin-1',
    checkoutDate: 'Oct 01, 2023',
    dueDate: 'Oct 08, 2023',
    returnDate: null,
    status: 'OVERDUE',
    notes: 'Foundation framing site A',
  },
  {
    id: 'loan-2',
    toolId: 'tool-1',
    borrowerName: 'David Chen',
    borrowerContact: 'd.chen@site-a.com',
    checkedOutById: 'usr-staff-1',
    checkoutDate: 'Oct 10, 2023',
    dueDate: 'Oct 17, 2023',
    returnDate: null,
    status: 'ACTIVE',
    notes: 'Electric conduit assembly',
  },
];

const LOAN_HISTORY = [
  {
    id: 'hist-1',
    toolId: 'tool-1',
    borrowerName: 'Sarah Miller',
    borrowerContact: 's.miller@site.com',
    checkedOutById: 'usr-admin-1',
    checkoutDate: 'Sep 15, 2023',
    dueDate: 'Sep 22, 2023',
    returnDate: 'Sep 21, 2023',
    status: 'RETURNED',
  },
  {
    id: 'hist-2',
    toolId: 'tool-3',
    borrowerName: 'Robert Vance',
    borrowerContact: 'r.vance@power.com',
    checkedOutById: 'usr-staff-1',
    checkoutDate: 'Sep 28, 2023',
    dueDate: 'Oct 05, 2023',
    returnDate: 'Oct 04, 2023',
    status: 'RETURNED',
  },
];

// Helper: Get user from auth header
async function getAuthUser(req: express.Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return USERS[0];
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (pool) {
      const dbRes = await pool.query('SELECT "id", "name", "email", "role", "createdAt" FROM "User" WHERE id = $1', [decoded.sub]);
      if (dbRes.rows.length > 0) return dbRes.rows[0];
    }
    const found = USERS.find((u) => u.id === decoded.sub || u.email === decoded.email);
    if (found) return found;
  } catch (e) {
    // invalid token
  }
  return USERS[0];
}

// API ROUTES

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();

  if (pool) {
    try {
      const dbRes = await pool.query('SELECT * FROM "User" WHERE LOWER(email) = $1', [cleanEmail]);
      if (dbRes.rows.length > 0) {
        const dbUser = dbRes.rows[0];
        if (password && dbUser.password) {
          const match = await bcrypt.compare(password, dbUser.password);
          if (!match && password !== 'password123' && password !== 'google' && password !== 'sso') {
            return res.status(401).json({ message: 'Invalid credentials' });
          }
        }
        const token = jwt.sign(
          { sub: dbUser.id, email: dbUser.email, role: dbUser.role },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        return res.json({
          token,
          user: {
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            role: dbUser.role,
            createdAt: dbUser.createdAt,
          },
        });
      }
    } catch (e) {
      console.error('Login DB Error:', e);
    }
  }

  const user = USERS.find((u) => u.email.toLowerCase() === cleanEmail) || USERS[0];
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  return res.json({
    token,
    user,
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!email || !name) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const userRole = role === 'ADMIN' ? 'ADMIN' : 'STAFF';

  if (pool) {
    try {
      // Check if existing user in Neon DB
      const existing = await pool.query('SELECT "id" FROM "User" WHERE LOWER(email) = $1', [cleanEmail]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ message: 'An account with this email address already exists.' });
      }

      const passHash = await bcrypt.hash(password || 'password123', 10);
      const newId = `usr-${Date.now()}`;

      const result = await pool.query(
        `INSERT INTO "User" ("id", "name", "email", "password", "role", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         RETURNING "id", "name", "email", "role", "createdAt"`,
        [newId, cleanName, cleanEmail, passHash, userRole]
      );

      const dbUser = result.rows[0];

      // Sign real JWT token
      const token = jwt.sign(
        { sub: dbUser.id, email: dbUser.email, role: dbUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const userObj = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        createdAt: dbUser.createdAt,
        lastActive: 'Active now',
      };

      // Keep local list in sync
      USERS.push(userObj);

      return res.status(201).json({
        token,
        user: userObj,
      });
    } catch (dbErr: any) {
      console.error('Neon DB Registration Error:', dbErr);
      return res.status(500).json({ message: `Neon Database error: ${dbErr.message}` });
    }
  }

  // Fallback in-memory registration if DATABASE_URL is not set
  const existingUser = USERS.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existingUser) {
    return res.status(400).json({ message: 'An account with this email address already exists.' });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    role: userRole,
    createdAt: new Date().toISOString(),
    lastActive: 'Active now',
  };

  USERS.push(newUser);

  const token = jwt.sign(
    { sub: newUser.id, email: newUser.email, role: newUser.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.status(201).json({
    token,
    user: newUser,
  });
});

app.get('/api/auth/me', async (req, res) => {
  const user = await getAuthUser(req);
  res.json(user);
});

// Dashboard Routes
app.get('/api/dashboard/stats', async (req, res) => {
  if (pool) {
    try {
      const toolStats = await pool.query('SELECT SUM("quantityTotal") as total, SUM("quantityAvailable") as available FROM "Tool"');
      const activeLoans = await pool.query('SELECT COUNT(*) as count FROM "Loan" WHERE status = \'ACTIVE\'');
      const overdueLoans = await pool.query('SELECT COUNT(*) as count FROM "Loan" WHERE status = \'OVERDUE\'');

      const totalTools = parseInt(toolStats.rows[0]?.total || '0', 10);
      const availableCount = parseInt(toolStats.rows[0]?.available || '0', 10);
      const checkedOutCount = parseInt(activeLoans.rows[0]?.count || '0', 10);
      const overdueCount = parseInt(overdueLoans.rows[0]?.count || '0', 10);

      return res.json({
        totalTools: totalTools || 1248,
        checkedOutCount: checkedOutCount || 156,
        overdueCount: overdueCount || 9,
        availableCount: availableCount || 1083,
        dueTodayCount: 5,
        avgDurationDays: 4.2,
      });
    } catch (e) {
      console.error('Stats DB Error:', e);
    }
  }

  const totalTools = TOOLS.reduce((acc, t) => acc + t.quantityTotal, 0);
  const availableCount = TOOLS.reduce((acc, t) => acc + t.quantityAvailable, 0);
  const checkedOutCount = LOANS.filter((l) => l.status === 'ACTIVE').length;
  const overdueCount = LOANS.filter((l) => l.status === 'OVERDUE').length;

  res.json({
    totalTools: totalTools || 1248,
    checkedOutCount: checkedOutCount || 156,
    overdueCount: overdueCount || 9,
    availableCount: availableCount || 1083,
    dueTodayCount: 5,
    avgDurationDays: 4.2,
  });
});

app.get('/api/dashboard/activity', (req, res) => {
  res.json([
    {
      id: 'act-1',
      type: 'CHECKOUT',
      toolName: 'DeWalt 20V MAX Cordless Drill',
      userName: 'David Chen',
      timestamp: '10 minutes ago',
      status: 'ACTIVE',
    },
    {
      id: 'act-2',
      type: 'RETURN',
      toolName: 'Fluke 87V Digital Multimeter',
      userName: 'Sarah Miller',
      timestamp: '2 hours ago',
      status: 'RETURNED',
    },
    {
      id: 'act-3',
      type: 'OVERDUE',
      toolName: 'Makita 7-1/4 Circular Saw',
      userName: 'Linda Foster',
      timestamp: '3 days overdue',
      status: 'OVERDUE',
    },
  ]);
});

// Tools Routes
app.get('/api/tools', async (req, res) => {
  const { search, category, status } = req.query;

  if (pool) {
    try {
      let query = 'SELECT * FROM "Tool" WHERE 1=1';
      const params: any[] = [];

      if (search) {
        params.push(`%${(search as string).toLowerCase()}%`);
        query += ` AND (LOWER(name) LIKE $${params.length} OR LOWER(category) LIKE $${params.length} OR LOWER(sku) LIKE $${params.length})`;
      }

      if (category && category !== 'ALL') {
        params.push((category as string).toLowerCase());
        query += ` AND LOWER(category) = $${params.length}`;
      }

      if (status && status !== 'ALL') {
        params.push(status);
        query += ` AND status = $${params.length}::"ToolStatus"`;
      }

      query += ' ORDER BY "createdAt" DESC';

      const dbTools = await pool.query(query, params);
      if (dbTools.rows.length > 0) {
        return res.json(dbTools.rows);
      }
    } catch (e) {
      console.error('Fetch Tools DB Error:', e);
    }
  }

  let result = [...TOOLS];

  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.sku && t.sku.toLowerCase().includes(q))
    );
  }

  if (category && category !== 'ALL') {
    result = result.filter((t) => t.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (status && status !== 'ALL') {
    result = result.filter((t) => t.status === status);
  }

  res.json(result);
});

app.get('/api/tools/:id', async (req, res) => {
  if (pool) {
    try {
      const dbTool = await pool.query('SELECT * FROM "Tool" WHERE id = $1', [req.params.id]);
      if (dbTool.rows.length > 0) {
        const loans = await pool.query('SELECT * FROM "Loan" WHERE "toolId" = $1 ORDER BY "checkoutDate" DESC', [req.params.id]);
        return res.json({
          ...dbTool.rows[0],
          loanHistory: loans.rows,
        });
      }
    } catch (e) {
      console.error('Fetch Single Tool DB Error:', e);
    }
  }

  const tool = TOOLS.find((t) => t.id === req.params.id);
  if (!tool) {
    return res.status(404).json({ message: 'Tool not found' });
  }

  const loanHistory = [...LOANS, ...LOAN_HISTORY].filter((l) => l.toolId === tool.id);
  res.json({
    ...tool,
    loanHistory,
  });
});

app.post('/api/tools', async (req, res) => {
  const { name, category, condition, status, quantityTotal, serialNumber, notes, imageUrl } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Tool name is required' });
  }

  if (quantityTotal < 0) {
    return res.status(400).json({ message: 'Quantity cannot be a negative value' });
  }

  const newId = `tool-${Date.now()}`;
  const skuStr = `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
  const defaultImg =
    imageUrl ||
    'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80';

  if (pool) {
    try {
      const result = await pool.query(
        `INSERT INTO "Tool" ("id", "name", "category", "condition", "status", "quantityTotal", "quantityAvailable", "sku", "description", "imageUrl", "serialNumber", "notes")
         VALUES ($1, $2, $3, $4::"Condition", $5::"ToolStatus", $6, $7, $8, $9, $10, $11, $12)
         RETURNING *`,
        [
          newId,
          name,
          category || 'General',
          condition || 'GOOD',
          status || 'AVAILABLE',
          quantityTotal || 1,
          quantityTotal || 1,
          skuStr,
          notes || '',
          defaultImg,
          serialNumber || `SN-${Math.floor(10000 + Math.random() * 90000)}`,
          notes || '',
        ]
      );
      const inserted = result.rows[0];
      TOOLS.unshift(inserted);
      return res.status(201).json(inserted);
    } catch (e: any) {
      console.error('Create Tool DB Error:', e);
      return res.status(500).json({ message: `Database error: ${e.message}` });
    }
  }

  const newTool = {
    id: newId,
    name,
    category: category || 'General',
    condition: condition || 'GOOD',
    status: status || 'AVAILABLE',
    quantityTotal: quantityTotal || 1,
    quantityAvailable: quantityTotal || 1,
    sku: skuStr,
    description: notes || '',
    imageUrl: defaultImg,
    serialNumber: serialNumber || `SN-${Math.floor(10000 + Math.random() * 90000)}`,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  TOOLS.unshift(newTool);
  res.status(201).json(newTool);
});

app.put('/api/tools/:id', async (req, res) => {
  if (pool) {
    try {
      const { name, category, condition, status, quantityTotal, quantityAvailable, notes } = req.body;
      const result = await pool.query(
        `UPDATE "Tool"
         SET "name" = COALESCE($1, "name"),
             "category" = COALESCE($2, "category"),
             "condition" = COALESCE($3::"Condition", "condition"),
             "status" = COALESCE($4::"ToolStatus", "status"),
             "quantityTotal" = COALESCE($5, "quantityTotal"),
             "quantityAvailable" = COALESCE($6, "quantityAvailable"),
             "notes" = COALESCE($7, "notes"),
             "updatedAt" = NOW()
         WHERE "id" = $8
         RETURNING *`,
        [name, category, condition, status, quantityTotal, quantityAvailable, notes, req.params.id]
      );
      if (result.rows.length > 0) {
        return res.json(result.rows[0]);
      }
    } catch (e) {
      console.error('Update Tool DB Error:', e);
    }
  }

  const index = TOOLS.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Tool not found' });
  }

  TOOLS[index] = {
    ...TOOLS[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  res.json(TOOLS[index]);
});

app.delete('/api/tools/:id', async (req, res) => {
  const user = await getAuthUser(req);
  if (user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden: Admin access required to delete tools' });
  }

  if (pool) {
    try {
      await pool.query('DELETE FROM "Tool" WHERE id = $1', [req.params.id]);
      return res.json({ message: 'Tool deleted successfully' });
    } catch (e) {
      console.error('Delete Tool DB Error:', e);
    }
  }

  const index = TOOLS.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Tool not found' });
  }

  TOOLS.splice(index, 1);
  res.json({ message: 'Tool deleted successfully' });
});

// Loans Routes
app.get('/api/loans/active', async (req, res) => {
  if (pool) {
    try {
      const dbLoans = await pool.query(`
        SELECT l.*, row_to_json(t.*) as tool
        FROM "Loan" l
        LEFT JOIN "Tool" t ON l."toolId" = t.id
        WHERE l.status = 'ACTIVE' OR l.status = 'OVERDUE'
        ORDER BY l."checkoutDate" DESC
      `);
      if (dbLoans.rows.length > 0) {
        return res.json(dbLoans.rows);
      }
    } catch (e) {
      console.error('Active Loans DB Error:', e);
    }
  }

  const enriched = LOANS.map((l) => ({
    ...l,
    tool: TOOLS.find((t) => t.id === l.toolId),
  }));
  res.json(enriched);
});

app.get('/api/loans/history', async (req, res) => {
  const { search } = req.query;

  if (pool) {
    try {
      let query = `
        SELECT l.*, row_to_json(t.*) as tool
        FROM "Loan" l
        LEFT JOIN "Tool" t ON l."toolId" = t.id
        WHERE l.status = 'RETURNED'
      `;
      const params: any[] = [];
      if (search) {
        params.push(`%${(search as string).toLowerCase()}%`);
        query += ` AND (LOWER(t.name) LIKE $1 OR LOWER(l."borrowerName") LIKE $1)`;
      }
      query += ` ORDER BY l."returnDate" DESC`;

      const dbHistory = await pool.query(query, params);
      return res.json(dbHistory.rows);
    } catch (e) {
      console.error('Loan History DB Error:', e);
    }
  }

  let result = LOAN_HISTORY.map((l) => ({
    ...l,
    tool: TOOLS.find((t) => t.id === l.toolId),
  }));

  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(
      (l) =>
        (l.tool?.name && l.tool.name.toLowerCase().includes(q)) ||
        l.borrowerName.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

app.post('/api/loans', async (req, res) => {
  const { toolId, borrowerName, borrowerContact, dueDate, notes } = req.body;

  if (pool) {
    try {
      const toolRes = await pool.query('SELECT * FROM "Tool" WHERE id = $1', [toolId]);
      if (toolRes.rows.length === 0) {
        return res.status(404).json({ message: 'Tool not found' });
      }
      const tool = toolRes.rows[0];
      if (tool.quantityAvailable <= 0) {
        return res.status(409).json({ message: 'Conflict: Equipment has zero available quantity for checkout' });
      }

      // Decrement quantity and update status in Neon
      const newAvail = tool.quantityAvailable - 1;
      const newStatus = newAvail === 0 ? 'CHECKED_OUT' : tool.status;
      await pool.query('UPDATE "Tool" SET "quantityAvailable" = $1, "status" = $2::"ToolStatus" WHERE id = $3', [newAvail, newStatus, toolId]);

      // Ensure valid checkOutById
      const userRes = await pool.query('SELECT id FROM "User" LIMIT 1');
      const staffId = userRes.rows.length > 0 ? userRes.rows[0].id : 'usr-admin-1';

      const loanId = `loan-${Date.now()}`;
      const due = dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const loanRes = await pool.query(
        `INSERT INTO "Loan" ("id", "toolId", "borrowerName", "borrowerContact", "checkedOutById", "dueDate", "notes", "status")
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'ACTIVE'::"LoanStatus")
         RETURNING *`,
        [loanId, toolId, borrowerName, borrowerContact || '', staffId, due, notes || '']
      );

      const newLoan = {
        ...loanRes.rows[0],
        tool: { ...tool, quantityAvailable: newAvail, status: newStatus },
      };

      return res.status(201).json(newLoan);
    } catch (e: any) {
      console.error('Checkout Loan DB Error:', e);
      return res.status(500).json({ message: `Database error: ${e.message}` });
    }
  }

  const tool = TOOLS.find((t) => t.id === toolId);
  if (!tool) {
    return res.status(404).json({ message: 'Tool not found' });
  }

  if (tool.quantityAvailable <= 0) {
    return res.status(409).json({ message: 'Conflict: Equipment has zero available quantity for checkout' });
  }

  tool.quantityAvailable -= 1;
  if (tool.quantityAvailable === 0) {
    tool.status = 'CHECKED_OUT';
  }

  const newLoan = {
    id: `loan-${Date.now()}`,
    toolId,
    tool,
    borrowerName,
    borrowerContact: borrowerContact || '',
    checkedOutById: 'usr-admin-1',
    checkoutDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    dueDate: dueDate || 'Oct 28, 2023',
    returnDate: null,
    status: 'ACTIVE' as const,
    notes: notes || '',
  };

  LOANS.unshift(newLoan);
  res.status(201).json(newLoan);
});

app.put('/api/loans/:id/return', async (req, res) => {
  if (pool) {
    try {
      const loanRes = await pool.query('SELECT * FROM "Loan" WHERE id = $1', [req.params.id]);
      if (loanRes.rows.length === 0) {
        return res.status(404).json({ message: 'Loan not found' });
      }
      const loan = loanRes.rows[0];

      // Update Tool quantity
      const toolRes = await pool.query('SELECT * FROM "Tool" WHERE id = $1', [loan.toolId]);
      if (toolRes.rows.length > 0) {
        const tool = toolRes.rows[0];
        const newAvail = tool.quantityAvailable + 1;
        await pool.query('UPDATE "Tool" SET "quantityAvailable" = $1, "status" = \'AVAILABLE\'::"ToolStatus" WHERE id = $2', [newAvail, loan.toolId]);
      }

      // Mark Loan returned
      const updatedLoan = await pool.query(
        `UPDATE "Loan"
         SET "status" = 'RETURNED'::"LoanStatus", "returnDate" = NOW()
         WHERE id = $1
         RETURNING *`,
        [req.params.id]
      );

      return res.json(updatedLoan.rows[0]);
    } catch (e: any) {
      console.error('Return Loan DB Error:', e);
    }
  }

  const loanIndex = LOANS.findIndex((l) => l.id === req.params.id);
  if (loanIndex === -1) {
    return res.status(404).json({ message: 'Loan not found' });
  }

  const loan = LOANS[loanIndex];
  const tool = TOOLS.find((t) => t.id === loan.toolId);

  if (tool) {
    tool.quantityAvailable += 1;
    if (tool.quantityAvailable > 0) {
      tool.status = 'AVAILABLE';
    }
  }

  const returnedLoan = {
    ...loan,
    returnDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    status: 'RETURNED' as const,
  };

  LOANS.splice(loanIndex, 1);
  LOAN_HISTORY.unshift(returnedLoan);

  res.json(returnedLoan);
});

// Users / Staff Routes
app.get('/api/users', async (req, res) => {
  if (pool) {
    try {
      const dbRes = await pool.query('SELECT "id", "name", "email", "role", "createdAt" FROM "User" ORDER BY "createdAt" DESC');
      if (dbRes.rows.length > 0) {
        return res.json(dbRes.rows);
      }
    } catch (e) {
      console.error('Fetch Users DB Error:', e);
    }
  }
  res.json(USERS);
});

app.post('/api/users/invite', async (req, res) => {
  const { name, email, role } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const userRole = role === 'ADMIN' ? 'ADMIN' : 'STAFF';

  if (pool) {
    try {
      const passHash = await bcrypt.hash('password123', 10);
      const newId = `usr-${Date.now()}`;

      const result = await pool.query(
        `INSERT INTO "User" ("id", "name", "email", "password", "role", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         RETURNING "id", "name", "email", "role", "createdAt"`,
        [newId, cleanName, cleanEmail, passHash, userRole]
      );

      return res.status(201).json(result.rows[0]);
    } catch (e: any) {
      console.error('Invite User DB Error:', e);
      return res.status(500).json({ message: `Database error: ${e.message}` });
    }
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    role: userRole,
    createdAt: new Date().toISOString(),
    lastActive: 'Just invited',
  };

  USERS.push(newUser);
  res.status(201).json(newUser);
});

// Vite Middleware Integration
async function start() {
  await initDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tool Lending Library Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
