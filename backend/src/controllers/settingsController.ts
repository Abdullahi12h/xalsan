import { Response } from 'express';
import { TenantRequest } from '../middleware/tenant';
import { prisma } from '../utils/prisma';

export const getSettings = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;

    const school = await prisma.school.findUnique({
      where: { id: schoolId },
      include: { settings: true },
    });

    res.json(school);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSettings = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { name, phone, email, address, currency, receiptFooterText } = req.body;

    const school = await prisma.school.update({
      where: { id: schoolId },
      data: {
        name,
        phone,
        email,
        address,
        currency,
        receiptFooterText,
      },
    });

    res.json(school);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
