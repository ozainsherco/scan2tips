-- Scan2Tips SQL Server Enterprise Schema
CREATE DATABASE Scan2TipsDB;
GO

USE Scan2TipsDB;
GO

-- Companies / Establishments
CREATE TABLE Companies (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    type NVARCHAR(100),
    address NVARCHAR(500),
    city NVARCHAR(100),
    state NVARCHAR(50) DEFAULT 'TX',
    fee_percent DECIMAL(5,2) NOT NULL DEFAULT 7.00,
    fee_min DECIMAL(5,2) DEFAULT 7.00,
    fee_max DECIMAL(5,2) DEFAULT 9.00,
    theme NVARCHAR(20) DEFAULT 'dark',
    logo_url NVARCHAR(500),
    qr_code NVARCHAR(500),
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

-- Workers / Employees
CREATE TABLE Workers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    company_id UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Companies(id),
    name NVARCHAR(255) NOT NULL,
    role NVARCHAR(100),
    avatar_color NVARCHAR(20) DEFAULT 'av-1',
    initials NVARCHAR(10),
    email NVARCHAR(255),
    phone NVARCHAR(50),
    pin_hash NVARCHAR(255),
    daily_balance DECIMAL(10,2) DEFAULT 0,
    total_tips DECIMAL(10,2) DEFAULT 0,
    tip_count INT DEFAULT 0,
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Users (Admins & Super Admins)
CREATE TABLE Users (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    company_id UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES Companies(id),
    email NVARCHAR(255) UNIQUE NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(20) NOT NULL DEFAULT 'admin', -- superadmin, admin, viewer
    name NVARCHAR(255),
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Tip Presets configurable per company
CREATE TABLE TipPresets (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    company_id UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Companies(id),
    amount DECIMAL(10,2) NOT NULL,
    label_en NVARCHAR(50),
    label_es NVARCHAR(50),
    sort_order INT DEFAULT 0,
    is_active BIT DEFAULT 1
);

-- Transactions / Tips
CREATE TABLE Transactions (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    company_id UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Companies(id),
    worker_id UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Workers(id),
    tip_amount DECIMAL(10,2) NOT NULL,
    fee_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    fee_percent_applied DECIMAL(5,2) NOT NULL,
    payment_method NVARCHAR(50),
    payment_ref NVARCHAR(255),
    client_ip NVARCHAR(50),
    user_agent NVARCHAR(500),
    status NVARCHAR(20) DEFAULT 'completed', -- completed, refunded, chargeback
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Payouts (Daily downloads)
CREATE TABLE Payouts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    worker_id UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Workers(id),
    amount DECIMAL(10,2) NOT NULL,
    method NVARCHAR(50) DEFAULT 'bank_transfer',
    reference NVARCHAR(255),
    status NVARCHAR(20) DEFAULT 'pending', -- pending, completed, failed
    processed_by UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES Users(id),
    processed_at DATETIME2 NULL,
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Audit Log
CREATE TABLE AuditLog (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    user_id UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES Users(id),
    action NVARCHAR(100) NOT NULL,
    entity_type NVARCHAR(50),
    entity_id UNIQUEIDENTIFIER,
    old_values NVARCHAR(MAX),
    new_values NVARCHAR(MAX),
    ip_address NVARCHAR(50),
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Indexes for performance
CREATE INDEX IX_Transactions_Company ON Transactions(company_id, created_at);
CREATE INDEX IX_Transactions_Worker ON Transactions(worker_id, created_at);
CREATE INDEX IX_Workers_Company ON Workers(company_id, is_active);
CREATE INDEX IX_Payouts_Worker ON Payouts(worker_id, created_at);

-- Seed data
INSERT INTO Companies (name, type, address, city, fee_percent, fee_min, fee_max, theme)
VALUES ('AutoWash Premium', 'Autolavado', '123 Main St', 'Miami', 7.00, 7.00, 9.00, 'dark');

DECLARE @companyId UNIQUEIDENTIFIER = (SELECT id FROM Companies WHERE name = 'AutoWash Premium');

INSERT INTO Workers (company_id, name, role, avatar_color, initials)
VALUES 
(@companyId, 'Carlos M.', 'Lavado exterior', 'av-1', 'CM'),
(@companyId, 'Diana R.', 'Detailing', 'av-2', 'DR'),
(@companyId, 'Marcos T.', 'Secado y abrillantado', 'av-3', 'MT'),
(@companyId, 'Sofia V.', 'Interior & limpieza', 'av-4', 'SV'),
(@companyId, 'Jose L.', 'Lavado interior', 'av-5', 'JL'),
(@companyId, 'Ana P.', 'Caja y atencion', 'av-6', 'AP'),
(@companyId, 'Raul G.', 'Detailing premium', 'av-7', 'RG'),
(@companyId, 'Laura S.', 'Encerado y pulido', 'av-8', 'LS'),
(@companyId, 'Pedro H.', 'Aspirado', 'av-9', 'PH'),
(@companyId, 'Valeria K.', 'Recepcion', 'av-10', 'VK');

INSERT INTO TipPresets (company_id, amount, label_en, label_es, sort_order)
VALUES 
(@companyId, 1.00, 'Basic', 'Basico', 1),
(@companyId, 3.00, 'Good', 'Bueno', 2),
(@companyId, 5.00, 'Popular', 'Popular', 3),
(@companyId, 10.00, 'Excellent', 'Excelente', 4),
(@companyId, 20.00, 'Amazing', 'Increible', 5);

INSERT INTO Users (email, password_hash, role, name)
VALUES ('admin@scan2tips.com', '$2a$10$FakeHashForDemo123456789012345678901234567890', 'superadmin', 'System Admin');
