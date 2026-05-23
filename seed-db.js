const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

// Load environment variables manually in case it is run from command line
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@nextauth.com';
  const name = 'Admin User';
  const password = 'Password123!';

  console.log(`\n🔍 Checking if user ${email} exists in SQL Server...`);
  
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    console.log('⚠️  Admin user already exists. Re-seeding to ensure password is reset to "Password123!"...');
    await prisma.user.delete({
      where: { email }
    });
  }

  console.log('🔑 Hashing password "Password123!"...');
  const passwordHash = await bcrypt.hash(password, 10);

  console.log('🚀 Creating admin user with ADMIN role...');
  const admin = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'ADMIN',
      isDisabled: false
    }
  });

  console.log('✅ Admin user seeded successfully!\n');
  console.log('Credentials:');
  console.log(`- Email:    ${admin.email}`);
  console.log(`- Password: ${password}\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
