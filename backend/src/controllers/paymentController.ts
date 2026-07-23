import { Response } from 'express';
import { TenantRequest } from '../middleware/tenant';
import { prisma } from '../utils/prisma';

export const getPayments = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { month, year, search } = req.query;

    const where: any = { schoolId };
    if (month) where.paymentMonth = parseInt(month as string);
    if (year) where.paymentYear = parseInt(year as string);

    if (search) {
      where.student = {
        OR: [
          { firstName: { contains: search as string, mode: 'insensitive' } },
          { lastName: { contains: search as string, mode: 'insensitive' } },
          { studentId: { contains: search as string, mode: 'insensitive' } },
        ],
      };
    }

    const payments = await prisma.payment.findMany({
      where,
      include: { student: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(payments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createPayment = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { studentId, amountPaid, paymentMethod, paymentMonth, paymentYear, notes } = req.body;

    if (!studentId || !amountPaid || !paymentMonth || !paymentYear) {
      res.status(400).json({ error: 'Student ID, amount, month, and year are required' });
      return;
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    const status = amountPaid >= student.monthlyFee ? 'PAID' : 'PARTIAL';
    const refNo = `REC-${Date.now().toString().slice(-6)}`;

    const payment = await prisma.payment.create({
      data: {
        schoolId,
        studentId,
        amountPaid: parseFloat(amountPaid),
        paymentMethod: paymentMethod || 'CASH',
        referenceNo: refNo,
        paymentMonth: parseInt(paymentMonth),
        paymentYear: parseInt(paymentYear),
        status,
        notes,
        collectedById: req.user?.userId,
      },
      include: { student: true, school: true },
    });

    // If partial or full payment, update or resolve existing debts for this month
    const debt = await prisma.debt.findFirst({
      where: { schoolId, studentId, month: parseInt(paymentMonth), year: parseInt(paymentYear), status: 'PENDING' },
    });

    if (debt) {
      const remainingDue = debt.amountDue - parseFloat(amountPaid);
      if (remainingDue <= 0) {
        await prisma.debt.update({
          where: { id: debt.id },
          data: { status: 'PAID', amountDue: 0 },
        });
      } else {
        await prisma.debt.update({
          where: { id: debt.id },
          data: { amountDue: remainingDue },
        });
      }
    }

    res.status(201).json(payment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDebtors = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Get active students who have no payment for current month
    const students = await prisma.student.findMany({
      where: { schoolId, status: 'ACTIVE' },
      include: {
        payments: {
          where: { paymentMonth: currentMonth, paymentYear: currentYear },
        },
        debts: {
          where: { status: 'PENDING' },
        },
      },
    });

    const debtors = students
      .filter((s) => s.payments.length === 0 || s.debts.length > 0)
      .map((s) => {
        const totalDebt = s.debts.reduce((sum, d) => sum + d.amountDue, 0) + (s.payments.length === 0 ? s.monthlyFee : 0);
        return {
          student: s,
          currentMonthPaid: s.payments.length > 0,
          pendingDebts: s.debts,
          totalDebt,
        };
      });

    res.json(debtors);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
