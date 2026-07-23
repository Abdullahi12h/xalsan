import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { comparePassword } from '../utils/hash';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // 1. Check SuperAdmin
    const superAdmin = await prisma.superAdmin.findUnique({ where: { email } });
    if (superAdmin) {
      const isValid = await comparePassword(password, superAdmin.password);
      if (!isValid) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const tokens = generateTokens({
        userId: superAdmin.id,
        email: superAdmin.email,
        role: 'SUPER_ADMIN',
      });

      res.json({
        user: {
          id: superAdmin.id,
          name: superAdmin.name,
          email: superAdmin.email,
          role: 'SUPER_ADMIN',
        },
        ...tokens,
      });
      return;
    }

    // 2. Check School User / Admin
    const user = await prisma.user.findUnique({
      where: { email },
      include: { school: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials or account deactivated' });
      return;
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    if (user.school && user.school.status === 'SUSPENDED') {
      res.status(403).json({ error: 'Your school subscription is suspended.' });
      return;
    }

    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
    });

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
        schoolName: user.school?.name,
        currency: user.school?.currency || 'USD',
      },
      ...tokens,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Login failed' });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token required' });
      return;
    }

    const decoded = verifyRefreshToken(refreshToken);
    const tokens = generateTokens({
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      schoolId: decoded.schoolId,
    });

    res.json(tokens);
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
};

export const me = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (req.user.role === 'SUPER_ADMIN') {
      const admin = await prisma.superAdmin.findUnique({ where: { id: req.user.userId } });
      res.json({ user: admin, role: 'SUPER_ADMIN' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { school: true },
    });

    res.json({ user, role: req.user.role, school: user?.school });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
