import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Create Super Admin
  const hashedSuperPassword = await bcrypt.hash('SuperAdmin123!', 12);
  const superAdmin = await prisma.superAdmin.upsert({
    where: { email: 'superadmin@educloud.com' },
    update: {},
    create: {
      email: 'superadmin@educloud.com',
      password: hashedSuperPassword,
      name: 'Platform Super Admin',
    },
  });
  console.log('✅ Super Admin created:', superAdmin.email);

  // 2. Create Demo School Tenant
  const hashedAdminPassword = await bcrypt.hash('Admin123!', 12);
  const school = await prisma.school.upsert({
    where: { slug: 'bareefad-academy' },
    update: {},
    create: {
      name: 'Bareefad Education Academy',
      slug: 'bareefad-academy',
      code: 'BEA-2026',
      email: 'info@bareefad.com',
      phone: '+252 61 5000000',
      address: 'Mogadishu, Somalia',
      currency: 'USD',
      receiptFooterText: 'Thank you for choosing Bareefad Education Academy!',
      subscriptions: {
        create: {
          planName: 'Enterprise Pro',
          price: 49.99,
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
        },
      },
      users: {
        create: [
          {
            name: 'School Admin',
            email: 'admin@bareefad.com',
            password: hashedAdminPassword,
            role: 'ADMIN',
          },
          {
            name: 'Staff User',
            email: 'user@bareefad.com',
            password: await bcrypt.hash('User123!', 12),
            role: 'USER',
          },
        ],
      },
      settings: {
        create: {
          themeColor: '#3b82f6',
          primaryLanguage: 'en',
        },
      },
    },
  });
  console.log('✅ Demo School created:', school.name);

  // 3. Create Sample Students
  const sampleStudents = [
    { studentId: 'STD-001', firstName: 'Mohamed', lastName: 'Abdi', shift: 'AFTERNOON' as const, classGrade: 'Grade 10', monthlyFee: 30.0, gender: 'MALE' as const },
    { studentId: 'STD-002', firstName: 'Aisha', lastName: 'Hassan', shift: 'AFTERNOON' as const, classGrade: 'Grade 10', monthlyFee: 30.0, gender: 'FEMALE' as const },
    { studentId: 'STD-003', firstName: 'Hamza', lastName: 'Ali', shift: 'EVENING' as const, classGrade: 'Grade 11', monthlyFee: 35.0, gender: 'MALE' as const },
    { studentId: 'STD-004', firstName: 'Fatima', lastName: 'Omar', shift: 'EVENING' as const, classGrade: 'Grade 11', monthlyFee: 35.0, gender: 'FEMALE' as const },
    { studentId: 'STD-005', firstName: 'Yusuf', lastName: 'Ibrahim', shift: 'AFTERNOON' as const, classGrade: 'Grade 9', monthlyFee: 25.0, gender: 'MALE' as const },
  ];

  for (const s of sampleStudents) {
    await prisma.student.upsert({
      where: {
        schoolId_studentId: {
          schoolId: school.id,
          studentId: s.studentId,
        },
      },
      update: {},
      create: {
        schoolId: school.id,
        ...s,
      },
    });
  }
  console.log('✅ Sample Students created');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
