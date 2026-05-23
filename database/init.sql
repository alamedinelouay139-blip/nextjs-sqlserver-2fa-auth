-- ==================================================
-- SQL Server Initialization Script
-- Database: NextAuthProjectDB
-- ==================================================

-- 1. Create database if it does not exist
IF DB_ID('NextAuthProjectDB') IS NULL
BEGIN
    CREATE DATABASE NextAuthProjectDB;
END
GO

USE NextAuthProjectDB;
GO

-- 2. Create Users table
IF NOT EXISTS (
    SELECT * FROM sys.tables WHERE name = 'Users'
)
BEGIN
    CREATE TABLE Users (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(100) NOT NULL,
        Email NVARCHAR(255) NOT NULL,
        PasswordHash NVARCHAR(MAX) NOT NULL,
        Role NVARCHAR(20) NOT NULL DEFAULT 'USER',
        IsDisabled BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

        CONSTRAINT CK_Users_Role CHECK (Role IN ('USER', 'ADMIN'))
    );
END
GO

-- 3. Create Unique Index on Users.Email
IF NOT EXISTS (
    SELECT * FROM sys.indexes 
    WHERE name = 'UX_Users_Email' AND object_id = OBJECT_ID('Users')
)
BEGIN
    CREATE UNIQUE INDEX UX_Users_Email ON Users(Email);
END
GO

-- 4. Create OTPs table
IF NOT EXISTS (
    SELECT * FROM sys.tables WHERE name = 'OTPs'
)
BEGIN
    CREATE TABLE OTPs (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        UserId UNIQUEIDENTIFIER NOT NULL,
        Code NVARCHAR(10) NOT NULL,
        ExpiresAt DATETIME2 NOT NULL,
        Used BIT NOT NULL DEFAULT 0,
        Attempts INT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_OTPs_Users FOREIGN KEY (UserId)
        REFERENCES Users(Id)
        ON DELETE CASCADE
    );
END
GO

-- 5. Create Indexes for OTPs
IF NOT EXISTS (
    SELECT * FROM sys.indexes 
    WHERE name = 'IX_OTPs_UserId' AND object_id = OBJECT_ID('OTPs')
)
BEGIN
    CREATE INDEX IX_OTPs_UserId ON OTPs(UserId);
END
GO

IF NOT EXISTS (
    SELECT * FROM sys.indexes 
    WHERE name = 'IX_OTPs_Code' AND object_id = OBJECT_ID('OTPs')
)
BEGIN
    CREATE INDEX IX_OTPs_Code ON OTPs(Code);
END
GO

IF NOT EXISTS (
    SELECT * FROM sys.indexes 
    WHERE name = 'IX_OTPs_ExpiresAt' AND object_id = OBJECT_ID('OTPs')
)
BEGIN
    CREATE INDEX IX_OTPs_ExpiresAt ON OTPs(ExpiresAt);
END
GO

-- 6. Seed Default Admin User if it does not exist
-- Email: admin@nextauth.com
-- Password: c!
-- Password Hash: $2b$10$EixZaYVK1fsAH1NCeTj2ueF7e67f7K8Zc54cR/4qfJ5/x.D1dGvXq
IF NOT EXISTS (
    SELECT * FROM Users WHERE Email = 'admin@nextauth.com'
)
BEGIN
    INSERT INTO Users (Id, Name, Email, PasswordHash, Role, IsDisabled, CreatedAt, UpdatedAt)
    VALUES (
        NEWID(),
        N'Admin User',
        N'admin@nextauth.com',
        N'$2b$10$EixZaYVK1fsAH1NCeTj2ueF7e67f7K8Zc54cR/4qfJ5/x.D1dGvXq',
        N'ADMIN',
        0,
        GETDATE(),
        GETDATE()
    );
    PRINT 'Default Admin User Seeded Successfully!';
END
ELSE
BEGIN
    PRINT 'Admin User already exists. Skipping seed.';
END
GO
