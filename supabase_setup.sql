-- ==========================================
-- MAHARAAJ BANK - SUPABASE SETUP SCRIPT
-- ==========================================
-- Run this script in the Supabase SQL Editor to create all required tables
-- and seed the default admin and user accounts.

-- Enable pgcrypto extension for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------
-- 1. CREATE TABLES (PUBLIC SCHEMA)
-- ------------------------------------------

-- Drop existing tables to ensure a clean schema with all required columns
DROP TABLE IF EXISTS public.transfers CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.accounts CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Profile / Extra User Data
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'customer')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
    "createdAt" TIMESTAMPTZ DEFAULT NOW(),
    dob DATE,
    photo_url TEXT
);

-- Bank Accounts
CREATE TABLE IF NOT EXISTS public.accounts (
    id TEXT PRIMARY KEY,
    "userId" UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    "accountNumber" TEXT UNIQUE NOT NULL,
    "accountType" TEXT NOT NULL CHECK ("accountType" IN ('savings', 'current')),
    balance NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Transaction History
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    "accountId" TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('deposit', 'withdraw')),
    amount NUMERIC NOT NULL CHECK (amount > 0),
    "balanceAfter" NUMERIC NOT NULL,
    "transferId" TEXT,
    "counterpartyAccount" TEXT,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Transfer Records
CREATE TABLE IF NOT EXISTS public.transfers (
    id TEXT PRIMARY KEY,
    "fromAccount" TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    "toAccount" TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------
-- 2. DISABLE ROW LEVEL SECURITY (RLS)
-- ------------------------------------------
-- Since the frontend handles access control directly as per the code design
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transfers DISABLE ROW LEVEL SECURITY;

-- ------------------------------------------
-- 3. SEED ADMIN & CUSTOMER ACCOUNTS
-- ------------------------------------------

-- A. Clean existing seeds if they exist to avoid duplicate/conflict errors
DELETE FROM auth.users WHERE email IN (
    'admin@bank.local', 'thala07@gmail.com', 'vk18@gmail.com', 'badshah@gmail.com',
    'rohit45@gmail.com', 'srt10@gmail.com', 'rtata@tata.com', 'mambani@ril.com',
    'elon@tesla.com', 'bill@microsoft.com', 'steve@apple.com',
    'mark@facebook.com', 'larry@google.com', 'sergey@google.com', 'satya@microsoft.com',
    'tim@apple.com', 'jeff@amazon.com', 'jack@alibaba.com', 'elon2@spacex.com'
);
DELETE FROM auth.identities WHERE provider = 'email' AND identity_data->>'email' IN (
    'admin@bank.local', 'thala07@gmail.com', 'vk18@gmail.com', 'badshah@gmail.com',
    'rohit45@gmail.com', 'srt10@gmail.com', 'rtata@tata.com', 'mambani@ril.com',
    'elon@tesla.com', 'bill@microsoft.com', 'steve@apple.com',
    'mark@facebook.com', 'larry@google.com', 'sergey@google.com', 'satya@microsoft.com',
    'tim@apple.com', 'jeff@amazon.com', 'jack@alibaba.com', 'elon2@spacex.com'
);

-- B. Create Auth users (with encrypted passwords and required token formats)
INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, 
    recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, 
    created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
)
VALUES 
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'admin@bank.local', crypt('admin123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'thala07@gmail.com', crypt('Thala07', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'vk18@gmail.com', crypt('VK18', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'badshah@gmail.com', crypt('badshah', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000010', 'authenticated', 'authenticated', 'rohit45@gmail.com', crypt('Hitman45', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000011', 'authenticated', 'authenticated', 'srt10@gmail.com', crypt('MasterBlaster', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000012', 'authenticated', 'authenticated', 'rtata@tata.com', crypt('TataTrust', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000013', 'authenticated', 'authenticated', 'mambani@ril.com', crypt('Reliance1', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000014', 'authenticated', 'authenticated', 'elon@tesla.com', crypt('Dogefather', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000015', 'authenticated', 'authenticated', 'bill@microsoft.com', crypt('Windows95', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000016', 'authenticated', 'authenticated', 'steve@apple.com', crypt('AppleMac', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000017', 'authenticated', 'authenticated', 'mark@facebook.com', crypt('Zuck2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000018', 'authenticated', 'authenticated', 'larry@google.com', crypt('PageRank1', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000019', 'authenticated', 'authenticated', 'sergey@google.com', crypt('Brin2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000020', 'authenticated', 'authenticated', 'satya@microsoft.com', crypt('Azure2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000021', 'authenticated', 'authenticated', 'tim@apple.com', crypt('iCook2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000022', 'authenticated', 'authenticated', 'jeff@amazon.com', crypt('Prime2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000023', 'authenticated', 'authenticated', 'jack@alibaba.com', crypt('Baba2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000024', 'authenticated', 'authenticated', 'elon2@spacex.com', crypt('Mars2024', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', '');

-- C. Create Auth identities (linking provider to users)
INSERT INTO auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, provider_id)
VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000001', 'email', 'admin@bank.local'), 'email', now(), now(), now(), 'admin@bank.local'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000002', 'email', 'thala07@gmail.com'), 'email', now(), now(), now(), 'thala07@gmail.com'),
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000003', 'email', 'vk18@gmail.com'), 'email', now(), now(), now(), 'vk18@gmail.com'),
('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000004', 'email', 'badshah@gmail.com'), 'email', now(), now(), now(), 'badshah@gmail.com'),
('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000010', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000010', 'email', 'rohit45@gmail.com'), 'email', now(), now(), now(), 'rohit45@gmail.com'),
('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000011', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000011', 'email', 'srt10@gmail.com'), 'email', now(), now(), now(), 'srt10@gmail.com'),
('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000012', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000012', 'email', 'rtata@tata.com'), 'email', now(), now(), now(), 'rtata@tata.com'),
('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000013', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000013', 'email', 'mambani@ril.com'), 'email', now(), now(), now(), 'mambani@ril.com'),
('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000014', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000014', 'email', 'elon@tesla.com'), 'email', now(), now(), now(), 'elon@tesla.com'),
('00000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000015', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000015', 'email', 'bill@microsoft.com'), 'email', now(), now(), now(), 'bill@microsoft.com'),
('00000000-0000-0000-0000-000000000016', '00000000-0000-0000-0000-000000000016', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000016', 'email', 'steve@apple.com'), 'email', now(), now(), now(), 'steve@apple.com'),
('00000000-0000-0000-0000-000000000017', '00000000-0000-0000-0000-000000000017', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000017', 'email', 'mark@facebook.com'), 'email', now(), now(), now(), 'mark@facebook.com'),
('00000000-0000-0000-0000-000000000018', '00000000-0000-0000-0000-000000000018', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000018', 'email', 'larry@google.com'), 'email', now(), now(), now(), 'larry@google.com'),
('00000000-0000-0000-0000-000000000019', '00000000-0000-0000-0000-000000000019', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000019', 'email', 'sergey@google.com'), 'email', now(), now(), now(), 'sergey@google.com'),
('00000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-000000000020', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000020', 'email', 'satya@microsoft.com'), 'email', now(), now(), now(), 'satya@microsoft.com'),
('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000021', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000021', 'email', 'tim@apple.com'), 'email', now(), now(), now(), 'tim@apple.com'),
('00000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000022', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000022', 'email', 'jeff@amazon.com'), 'email', now(), now(), now(), 'jeff@amazon.com'),
('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000023', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000023', 'email', 'jack@alibaba.com'), 'email', now(), now(), now(), 'jack@alibaba.com'),
('00000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-000000000024', jsonb_build_object('sub', '00000000-0000-0000-0000-000000000024', 'email', 'elon2@spacex.com'), 'email', now(), now(), now(), 'elon2@spacex.com');

-- D. Create profiles in public.users
INSERT INTO public.users (id, name, email, role, status, "createdAt")
VALUES
('00000000-0000-0000-0000-000000000001', 'System Admin', 'admin@bank.local', 'admin', 'active', now()),
('00000000-0000-0000-0000-000000000002', 'MS DHONI', 'thala07@gmail.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000003', 'Virat Kohli', 'vk18@gmail.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000004', 'SRK', 'badshah@gmail.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000010', 'Rohit Sharma', 'rohit45@gmail.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000011', 'Sachin Tendulkar', 'srt10@gmail.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000012', 'Ratan Tata', 'rtata@tata.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000013', 'Mukesh Ambani', 'mambani@ril.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000014', 'Elon Musk', 'elon@tesla.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000015', 'Bill Gates', 'bill@microsoft.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000016', 'Steve Jobs', 'steve@apple.com', 'customer', 'active', now());

INSERT INTO public.users (id, name, email, role, status, "createdAt")
VALUES
('00000000-0000-0000-0000-000000000017', 'Mark Zuckerberg', 'mark@facebook.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000018', 'Larry Page', 'larry@google.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000019', 'Sergey Brin', 'sergey@google.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000020', 'Satya Nadella', 'satya@microsoft.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000021', 'Tim Cook', 'tim@apple.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000022', 'Jeff Bezos', 'jeff@amazon.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000023', 'Jack Ma', 'jack@alibaba.com', 'customer', 'active', now()),
('00000000-0000-0000-0000-000000000024', 'Elon Musk', 'elon2@spacex.com', 'customer', 'active', now());


-- E. Create bank accounts in public.accounts
INSERT INTO public.accounts (id, "userId", "accountNumber", "accountType", balance, status, "createdAt")
VALUES
('acc_admin_savings', '00000000-0000-0000-0000-000000000001', 'NB8987452310', 'savings', 100000.00, 'active', now()),
('acc_dhoni_savings', '00000000-0000-0000-0000-000000000002', 'NB7007070707', 'savings', 777777.00, 'active', now()),
('acc_kohli_savings', '00000000-0000-0000-0000-000000000003', 'NB1818181818', 'savings', 181818.00, 'active', now()),
('acc_srk_savings', '00000000-0000-0000-0000-000000000004', 'NB9999999999', 'savings', 555555.00, 'active', now()),
('acc_rohit_savings', '00000000-0000-0000-0000-000000000010', 'NB4545454545', 'savings', 264000.00, 'active', now()),
('acc_sachin_savings', '00000000-0000-0000-0000-000000000011', 'NB1010101010', 'savings', 100100.00, 'active', now()),
('acc_tata_savings', '00000000-0000-0000-0000-000000000012', 'NB8080808080', 'savings', 9999999.00, 'active', now()),
('acc_mukesh_savings', '00000000-0000-0000-0000-000000000013', 'NB1111111111', 'savings', 8888888.00, 'active', now()),
('acc_elon_savings', '00000000-0000-0000-0000-000000000014', 'NB4206942069', 'savings', 420000.00, 'active', now()),
('acc_bill_savings', '00000000-0000-0000-0000-000000000015', 'NB9595959595', 'savings', 500000.00, 'active', now()),
('acc_steve_savings', '00000000-0000-0000-0000-000000000016', 'NB1984198419', 'savings', 300000.00, 'active', now()),
('acc_fake1', '00000000-0000-0000-0000-000000000017', 'FB1234567890', 'savings', 5000.00, 'active', now()),
('acc_fake2', '00000000-0000-0000-0000-000000000018', 'FB2234567890', 'current', 15000.00, 'active', now()),
('acc_fake3', '00000000-0000-0000-0000-000000000019', 'FB3234567890', 'savings', 2500.00, 'active', now()),
('acc_fake4', '00000000-0000-0000-0000-000000000020', 'FB4234567890', 'savings', 8000.00, 'active', now()),
('acc_fake5', '00000000-0000-0000-0000-000000000021', 'FB5234567890', 'current', 12000.00, 'active', now()),
('acc_fake6', '00000000-0000-0000-0000-000000000022', 'FB6234567890', 'savings', 3000.00, 'active', now()),
('acc_fake7', '00000000-0000-0000-0000-000000000023', 'FB7234567890', 'savings', 7000.00, 'active', now()),
('acc_fake8', '00000000-0000-0000-0000-000000000024', 'FB8234567890', 'current', 20000.00, 'active', now());

-- ------------------------------------------
-- F. Seed Transfers
-- ------------------------------------------
INSERT INTO public.transfers (id, "fromAccount", "toAccount", amount, "createdAt")
VALUES
-- Dhoni → Kohli (60 days ago)
('txf_001', 'acc_dhoni_savings', 'acc_kohli_savings', 25000.00, now() - interval '60 days'),
-- Kohli → SRK (45 days ago)
('txf_002', 'acc_kohli_savings', 'acc_srk_savings',   15000.00, now() - interval '45 days'),
-- SRK → Rohit (30 days ago)
('txf_003', 'acc_srk_savings',   'acc_rohit_savings', 50000.00, now() - interval '30 days'),
-- Rohit → Sachin (20 days ago)
('txf_004', 'acc_rohit_savings', 'acc_sachin_savings',10000.00, now() - interval '20 days'),
-- Sachin → Tata (15 days ago)
('txf_005', 'acc_sachin_savings','acc_tata_savings',  20000.00, now() - interval '15 days'),
-- Tata → Mukesh (10 days ago)
('txf_006', 'acc_tata_savings',  'acc_mukesh_savings',75000.00, now() - interval '10 days'),
-- Mukesh → Elon (7 days ago)
('txf_007', 'acc_mukesh_savings','acc_elon_savings',  100000.00, now() - interval '7 days'),
-- Elon → Bill (5 days ago)
('txf_008', 'acc_elon_savings',  'acc_bill_savings',  30000.00, now() - interval '5 days'),
-- Bill → Steve (3 days ago)
('txf_009', 'acc_bill_savings',  'acc_steve_savings', 45000.00, now() - interval '3 days'),
-- Steve → Dhoni (2 days ago)
('txf_010', 'acc_steve_savings', 'acc_dhoni_savings', 18000.00, now() - interval '2 days'),
-- Kohli → Mukesh (1 day ago)
('txf_011', 'acc_kohli_savings', 'acc_mukesh_savings',  5000.00, now() - interval '1 day'),
-- Dhoni → SRK (6 hours ago)
('txf_012', 'acc_dhoni_savings', 'acc_srk_savings',   12000.00, now() - interval '6 hours');

-- ------------------------------------------
-- G. Seed Transactions (deposits & withdrawals)
-- ------------------------------------------
INSERT INTO public.transactions (id, "accountId", type, amount, "balanceAfter", "transferId", "counterpartyAccount", "createdAt")
VALUES
-- Dhoni: initial large deposit
('tx_d01', 'acc_dhoni_savings', 'deposit',  500000.00, 1277777.00, NULL, NULL, now() - interval '90 days'),
-- Dhoni: cash withdrawal
('tx_d02', 'acc_dhoni_savings', 'withdraw',  50000.00,  727777.00, NULL, NULL, now() - interval '75 days'),
-- Dhoni sent to Kohli (txf_001)
('tx_d03', 'acc_dhoni_savings', 'withdraw',  25000.00,  752777.00, 'txf_001', 'NB1818181818', now() - interval '60 days'),
('tx_d04', 'acc_kohli_savings', 'deposit',   25000.00,  206818.00, 'txf_001', 'NB7007070707', now() - interval '60 days'),
-- Dhoni received from Steve (txf_010)
('tx_d05', 'acc_dhoni_savings', 'deposit',   18000.00,  795777.00, 'txf_010', 'NB1984198419', now() - interval '2 days'),
('tx_d06', 'acc_steve_savings', 'withdraw',  18000.00,  282000.00, 'txf_010', 'NB7007070707', now() - interval '2 days'),
-- Dhoni sent to SRK (txf_012)
('tx_d07', 'acc_dhoni_savings', 'withdraw',  12000.00,  765777.00, 'txf_012', 'NB9999999999', now() - interval '6 hours'),
('tx_d08', 'acc_srk_savings',   'deposit',   12000.00,  567555.00, 'txf_012', 'NB7007070707', now() - interval '6 hours'),

-- Kohli: salary deposit
('tx_k01', 'acc_kohli_savings', 'deposit',   50000.00,  231818.00, NULL, NULL, now() - interval '80 days'),
-- Kohli sent to SRK (txf_002)
('tx_k02', 'acc_kohli_savings', 'withdraw',  15000.00,  176818.00, 'txf_002', 'NB9999999999', now() - interval '45 days'),
('tx_k03', 'acc_srk_savings',   'deposit',   15000.00,  570555.00, 'txf_002', 'NB1818181818', now() - interval '45 days'),
-- Kohli: ATM withdrawal
('tx_k04', 'acc_kohli_savings', 'withdraw',   5000.00,  171818.00, NULL, NULL, now() - interval '10 days'),
-- Kohli sent to Mukesh (txf_011)
('tx_k05', 'acc_kohli_savings', 'withdraw',   5000.00,  181818.00, 'txf_011', 'NB1111111111', now() - interval '1 day'),
('tx_k06', 'acc_mukesh_savings','deposit',    5000.00, 8968888.00, 'txf_011', 'NB1818181818', now() - interval '1 day'),

-- SRK: bonus deposit
('tx_s01', 'acc_srk_savings',   'deposit',  100000.00,  655555.00, NULL, NULL, now() - interval '70 days'),
-- SRK sent to Rohit (txf_003)
('tx_s02', 'acc_srk_savings',   'withdraw',  50000.00,  555555.00, 'txf_003', 'NB4545454545', now() - interval '30 days'),
('tx_s03', 'acc_rohit_savings', 'deposit',   50000.00,  314000.00, 'txf_003', 'NB9999999999', now() - interval '30 days'),

-- Rohit: monthly salary deposit
('tx_r01', 'acc_rohit_savings', 'deposit',   80000.00,  344000.00, NULL, NULL, now() - interval '55 days'),
-- Rohit sent to Sachin (txf_004)
('tx_r02', 'acc_rohit_savings', 'withdraw',  10000.00,  254000.00, 'txf_004', 'NB1010101010', now() - interval '20 days'),
('tx_r03', 'acc_sachin_savings','deposit',   10000.00,  110100.00, 'txf_004', 'NB4545454545', now() - interval '20 days'),

-- Sachin: royalty deposit
('tx_sc01','acc_sachin_savings','deposit',   30000.00,  130100.00, NULL, NULL, now() - interval '65 days'),
-- Sachin sent to Tata (txf_005)
('tx_sc02','acc_sachin_savings','withdraw',  20000.00,  100100.00, 'txf_005', 'NB8080808080', now() - interval '15 days'),
('tx_sc03','acc_tata_savings',  'deposit',   20000.00, 10019999.00,'txf_005', 'NB1010101010', now() - interval '15 days'),

-- Tata → Mukesh (txf_006)
('tx_t01', 'acc_tata_savings',  'withdraw',  75000.00, 9924999.00, 'txf_006', 'NB1111111111', now() - interval '10 days'),
('tx_t02', 'acc_mukesh_savings','deposit',   75000.00, 8963888.00, 'txf_006', 'NB8080808080', now() - interval '10 days'),

-- Mukesh → Elon (txf_007)
('tx_m01', 'acc_mukesh_savings','withdraw', 100000.00, 8888888.00, 'txf_007', 'NB4206942069', now() - interval '7 days'),
('tx_m02', 'acc_elon_savings',  'deposit',  100000.00,  520000.00, 'txf_007', 'NB1111111111', now() - interval '7 days'),

-- Elon → Bill (txf_008)
('tx_e01', 'acc_elon_savings',  'withdraw',  30000.00,  390000.00, 'txf_008', 'NB9595959595', now() - interval '5 days'),
('tx_e02', 'acc_bill_savings',  'deposit',   30000.00,  530000.00, 'txf_008', 'NB4206942069', now() - interval '5 days'),

-- Bill → Steve (txf_009)
('tx_b01', 'acc_bill_savings',  'withdraw',  45000.00,  455000.00, 'txf_009', 'NB1984198419', now() - interval '3 days'),
('tx_b02', 'acc_steve_savings', 'deposit',   45000.00,  345000.00, 'txf_009', 'NB9595959595', now() - interval '3 days'),

-- Elon: bonus cash deposit
('tx_e03', 'acc_elon_savings',  'deposit',   50000.00,  470000.00, NULL, NULL, now() - interval '40 days'),
-- Bill: consulting fee deposit
('tx_b03', 'acc_bill_savings',  'deposit',   75000.00,  575000.00, NULL, NULL, now() - interval '50 days'),
-- Steve: product sale deposit
('tx_st01','acc_steve_savings', 'deposit',   25000.00,  325000.00, NULL, NULL, now() - interval '35 days'),
-- Mukesh: dividends deposit
('tx_mu01','acc_mukesh_savings','deposit',  500000.00, 9388888.00, NULL, NULL, now() - interval '25 days'),
-- Tata: investment return deposit
('tx_ta01','acc_tata_savings',  'deposit',  200000.00,10199999.00, NULL, NULL, now() - interval '50 days');
