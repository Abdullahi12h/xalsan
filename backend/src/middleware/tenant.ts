import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { prisma } from '../utils/prisma';

export interface TenantRequest extends AuthenticatedRequest {
  schoolId?: string;
}

export const requireTenant = async (req: TenantRequest, res: Response, next: NextFunction): Promise<void> => {
  if (req.user?.role === 'SUPER_ADMIN') {
    // SuperAdmin can pass schoolId via headers or query if impersonating
    const headerSchoolId = req.headers['x-school-id'] as string;
    if (headerSchoolId) {
      req.schoolId = headerSchoolId;
    }
    next();
    return;
  }

  const schoolId = req.user?.schoolId;

  if (!schoolId) {
    res.status(403).json({ error: 'Tenant context missing. User is not assigned to a school.' });
    return;
  }

  // Check if school is active
  try {
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
      include: { subscriptions: { orderBy: { endDate: 'desc' }, take: 1 } },
    });

    if (!school || school.status === 'SUSPENDED') {
      res.status(403).json({ error: 'This school account is suspended or inactive.' });
      return;
    }

    req.schoolId = schoolId;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Error validating tenant status' });
  }
};
