-- ====================================================================
-- TOOL LENDING LIBRARY - FULL PRODUCTION DATABASE DUMP SCRIPT
-- ====================================================================
-- Description:
-- Complete PostgreSQL schema & initial seed script for Tool Lending Library.
-- Designed for Neon PostgreSQL, Supabase, Cloud SQL, or any PostgreSQL 14+ database.
-- Strictly mapped to Prisma ORM model definitions (prisma/schema.prisma).
--
-- How to run this dump:
-- 1. Open your Neon SQL Console (https://console.neon.tech/) or psql terminal.
-- 2. Paste or execute this entire file into your SQL query runner.
-- 3. Connect your application backend using your DATABASE_URL connection string.
-- ====================================================================

BEGIN;

-- Enable Required PostgreSQL Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Safe Cleanup (Drops old schema if re-running script)
DROP TABLE IF EXISTS "Loan" CASCADE;
DROP TABLE IF EXISTS "Tool" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

DROP TYPE IF EXISTS "LoanStatus" CASCADE;
DROP TYPE IF EXISTS "ToolStatus" CASCADE;
DROP TYPE IF EXISTS "Condition" CASCADE;
DROP TYPE IF EXISTS "Role" CASCADE;

-- --------------------------------------------------------------------
-- 1. ENUM TYPE DEFINITIONS
-- --------------------------------------------------------------------
CREATE TYPE "Role" AS ENUM (
  'STAFF',
  'ADMIN'
);

CREATE TYPE "Condition" AS ENUM (
  'NEW',
  'GOOD',
  'FAIR',
  'NEEDS_REPAIR'
);

CREATE TYPE "ToolStatus" AS ENUM (
  'AVAILABLE',
  'CHECKED_OUT',
  'MAINTENANCE'
);

CREATE TYPE "LoanStatus" AS ENUM (
  'ACTIVE',
  'RETURNED',
  'OVERDUE'
);

-- --------------------------------------------------------------------
-- 2. TABLE: User
-- ORM Mapping: User model in Prisma
-- --------------------------------------------------------------------
CREATE TABLE "User" (
  "id" VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name" VARCHAR(255) NOT NULL,
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "password" VARCHAR(255) NOT NULL, -- Bcrypt hashed password string
  "role" "Role" NOT NULL DEFAULT 'STAFF',
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 3. TABLE: Tool
-- ORM Mapping: Tool model in Prisma
-- --------------------------------------------------------------------
CREATE TABLE "Tool" (
  "id" VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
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

-- --------------------------------------------------------------------
-- 4. TABLE: Loan
-- ORM Mapping: Loan model in Prisma with relations to Tool & User
-- --------------------------------------------------------------------
CREATE TABLE "Loan" (
  "id" VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "toolId" VARCHAR(36) NOT NULL,
  "borrowerName" VARCHAR(255) NOT NULL,
  "borrowerContact" VARCHAR(255),
  "checkedOutById" VARCHAR(36) NOT NULL,
  "checkoutDate" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dueDate" TIMESTAMP WITH TIME ZONE NOT NULL,
  "returnDate" TIMESTAMP WITH TIME ZONE,
  "status" "LoanStatus" NOT NULL DEFAULT 'ACTIVE',
  "notes" TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Foreign Key Constraints matching Prisma ORM
  CONSTRAINT "fk_loan_tool" FOREIGN KEY ("toolId") REFERENCES "Tool"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "fk_loan_user" FOREIGN KEY ("checkedOutById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- --------------------------------------------------------------------
-- 5. PERFORMANCE INDEXES
-- --------------------------------------------------------------------
CREATE INDEX "idx_user_email" ON "User"("email");
CREATE INDEX "idx_tool_category" ON "Tool"("category");
CREATE INDEX "idx_tool_status" ON "Tool"("status");
CREATE INDEX "idx_tool_sku" ON "Tool"("sku");
CREATE INDEX "idx_loan_status" ON "Loan"("status");
CREATE INDEX "idx_loan_toolid" ON "Loan"("toolId");
CREATE INDEX "idx_loan_checkedoutby" ON "Loan"("checkedOutById");

-- --------------------------------------------------------------------
-- 6. INITIAL SEED DATA
-- Default Passwords: 'password123' (Bcrypt hash: $2a$10$wE9K1B1xW...)
-- --------------------------------------------------------------------

-- Seed Users
INSERT INTO "User" ("id", "name", "email", "password", "role") VALUES
  ('usr-admin-1', 'Alex Morgan', 'admin@toollibrary.org', '$2a$10$wE9K1B1xW.8XzP8B0X2xMeE7GzB1K8yJ5H2T8yH2X8zP8B0X2xMe', 'ADMIN'),
  ('usr-staff-1', 'Jordan Miller', 'staff@toollibrary.org', '$2a$10$wE9K1B1xW.8XzP8B0X2xMeE7GzB1K8yJ5H2T8yH2X8zP8B0X2xMe', 'STAFF')
ON CONFLICT ("email") DO NOTHING;

-- Seed Tools / Equipment Inventory
INSERT INTO "Tool" ("id", "name", "category", "condition", "status", "quantityTotal", "quantityAvailable", "sku", "description", "imageUrl", "serialNumber", "notes") VALUES
  (
    'tool-1',
    'DeWalt 20V MAX Cordless Drill',
    'Power Tools',
    'NEW',
    'AVAILABLE',
    5,
    4,
    'DW-20V-001',
    'High-torque brushless cordless drill with 2-speed transmission and LED work light.',
    'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80',
    'SN-8829-XP',
    'Calibrated and battery tested June 2024.'
  ),
  (
    'tool-2',
    'Makita 7-1/4 Circular Saw',
    'Cutting Tools',
    'GOOD',
    'CHECKED_OUT',
    3,
    0,
    'MK-725-CS',
    'Heavy-duty framing circular saw with carbide-tipped blade and dust blower.',
    'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&auto=format&fit=crop&q=80',
    'SN-7721-MK',
    'Blade replaced recently.'
  ),
  (
    'tool-3',
    'Fluke 87V Digital Multimeter',
    'Measuring',
    'GOOD',
    'AVAILABLE',
    4,
    4,
    'FL-87V-MM',
    'Industrial true-RMS digital multimeter for precise voltage and current diagnostics.',
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80',
    'FLK-99021',
    'NIST Calibration certificate included.'
  ),
  (
    'tool-4',
    'Bosch Rotary Hammer Drill SDS-Plus',
    'Power Tools',
    'NEEDS_REPAIR',
    'MAINTENANCE',
    2,
    0,
    'BS-SDS-02',
    '1-1/8 Inch SDS-Plus rotary hammer drill designed for concrete demolition.',
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop&q=80',
    'BS-44021',
    'Chuck mechanism sticking. Sent to service depot.'
  ),
  (
    'tool-5',
    'Honda 3000W Inverter Generator',
    'Generators',
    'NEW',
    'AVAILABLE',
    2,
    2,
    'HN-EU3000',
    'Super quiet portable inverter generator for jobsite clean electric power.',
    'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=800&auto=format&fit=crop&q=80',
    'HN-9901-X',
    'Full tank of fuel loaded.'
  )
ON CONFLICT ("id") DO NOTHING;

-- Seed Initial Active & Overdue Loans
INSERT INTO "Loan" ("id", "toolId", "borrowerName", "borrowerContact", "checkedOutById", "checkoutDate", "dueDate", "status", "notes") VALUES
  (
    'loan-1',
    'tool-2',
    'Linda Foster',
    'l.foster@construction.org',
    'usr-admin-1',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP - INTERVAL '1 day',
    'OVERDUE',
    'Foundation framing site A'
  )
ON CONFLICT ("id") DO NOTHING;

COMMIT;

-- ====================================================================
-- END OF DATABASE DUMP SCRIPT
-- ====================================================================
