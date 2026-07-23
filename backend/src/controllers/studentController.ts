import { Response } from 'express';
import { TenantRequest } from '../middleware/tenant';
import { prisma } from '../utils/prisma';

export const getStudents = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { search, shift, status, grade } = req.query;

    const where: any = { schoolId };

    if (shift) where.shift = shift as string;
    if (status) where.status = status as string;
    if (grade) where.classGrade = grade as string;

    if (search) {
      where.OR = [
        { firstName: { contains: search as string, mode: 'insensitive' } },
        { lastName: { contains: search as string, mode: 'insensitive' } },
        { studentId: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
        debts: { where: { status: 'PENDING' } },
      },
    });

    res.json(students);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createStudent = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { studentId, firstName, lastName, phone, parentPhone, gender, shift, classGrade, monthlyFee } = req.body;

    if (!studentId || !firstName || !lastName) {
      res.status(400).json({ error: 'Student ID, first name, and last name are required' });
      return;
    }

    const student = await prisma.student.create({
      data: {
        schoolId,
        studentId,
        firstName,
        lastName,
        phone,
        parentPhone,
        gender: gender || 'MALE',
        shift: shift || 'AFTERNOON',
        classGrade: classGrade || 'General',
        monthlyFee: monthlyFee ? parseFloat(monthlyFee) : 30.0,
      },
    });

    res.status(201).json(student);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'Student ID already exists in this school' });
      return;
    }
    res.status(500).json({ error: error.message });
  }
};

export const updateStudent = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { id } = req.params;

    const student = await prisma.student.updateMany({
      where: { id: id as string, schoolId },
      data: req.body,
    });

    res.json({ message: 'Student updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStudent = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { id } = req.params;

    await prisma.student.deleteMany({
      where: { id: id as string, schoolId },
    });

    res.json({ message: 'Student deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
