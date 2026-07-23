import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';
import { hashPassword } from '../utils/hash';

export const getSchools = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const schools = await prisma.school.findMany({
      include: {
        _count: {
          select: { students: true, users: true },
        },
        subscriptions: {
          orderBy: { endDate: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(schools);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSchool = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, slug, code, email, phone, address, currency, adminName, adminEmail, adminPassword } = req.body;

    if (!name || !slug || !code || !adminEmail || !adminPassword) {
      res.status(400).json({ error: 'Name, slug, code, admin email, and admin password are required' });
      return;
    }

    const hashedPassword = await hashPassword(adminPassword);

    const school = await prisma.school.create({
      data: {
        name,
        slug,
        code,
        email,
        phone,
        address,
        currency: currency || 'USD',
        subscriptions: {
          create: {
            planName: 'Pro Plan',
            price: 49.99,
            endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
            status: 'ACTIVE',
          },
        },
        users: {
          create: {
            name: adminName || `${name} Admin`,
            email: adminEmail,
            password: hashedPassword,
            role: 'ADMIN',
          },
        },
        settings: {
          create: {},
        },
      },
      include: { users: true, subscriptions: true },
    });

    res.status(201).json(school);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const toggleSchoolStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const school = await prisma.school.update({
      where: { id: id as string },
      data: { status },
    });

    res.json(school);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getSuperAdminStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const totalSchools = await prisma.school.count();
    const activeSchools = await prisma.school.count({ where: { status: 'ACTIVE' } });
    const totalStudents = await prisma.student.count();
    const totalRevenue = totalSchools * 49.99; // Simple calculation based on subscription price

    res.json({
      totalSchools,
      activeSchools,
      totalStudents,
      totalRevenue,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
