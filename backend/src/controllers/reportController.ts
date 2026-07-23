import { Response } from 'express';
import { TenantRequest } from '../middleware/tenant';
import { prisma } from '../utils/prisma';

export const getDashboardStats = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const totalStudents = await prisma.student.count({ where: { schoolId, status: 'ACTIVE' } });
    const afternoonStudents = await prisma.student.count({ where: { schoolId, status: 'ACTIVE', shift: 'AFTERNOON' } });
    const eveningStudents = await prisma.student.count({ where: { schoolId, status: 'ACTIVE', shift: 'EVENING' } });

    // Today's attendance
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const todaySessions = await prisma.attendanceSession.findMany({
      where: { schoolId, date: { gte: todayStart } },
      include: { records: true },
    });

    let todayPresent = 0;
    let todayAbsent = 0;
    todaySessions.forEach((s) => {
      s.records.forEach((r) => {
        if (r.status === 'PRESENT') todayPresent++;
        if (r.status === 'ABSENT') todayAbsent++;
      });
    });

    // Monthly payments total
    const monthlyPayments = await prisma.payment.aggregate({
      where: { schoolId, paymentMonth: currentMonth, paymentYear: currentYear },
      _sum: { amountPaid: true },
    });

    // Today's payments total
    const todayPayments = await prisma.payment.aggregate({
      where: { schoolId, createdAt: { gte: todayStart } },
      _sum: { amountPaid: true },
    });

    // Pending debtors count
    const paidStudentIds = await prisma.payment.findMany({
      where: { schoolId, paymentMonth: currentMonth, paymentYear: currentYear },
      select: { studentId: true },
    });

    const paidIdsSet = new Set(paidStudentIds.map((p) => p.studentId));
    const unpaidStudentsCount = totalStudents - paidIdsSet.size;

    res.json({
      totalStudents,
      afternoonStudents,
      eveningStudents,
      todayAttendance: { present: todayPresent, absent: todayAbsent },
      monthlyIncome: monthlyPayments._sum.amountPaid || 0,
      todayIncome: todayPayments._sum.amountPaid || 0,
      unpaidStudentsCount,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getChartData = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const currentYear = new Date().getFullYear();

    // 12 months income calculation
    const monthlyIncome = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 1; i <= 12; i++) {
      const agg = await prisma.payment.aggregate({
        where: { schoolId, paymentMonth: i, paymentYear: currentYear },
        _sum: { amountPaid: true },
      });

      monthlyIncome.push({
        month: months[i - 1],
        income: agg._sum.amountPaid || 0,
      });
    }

    res.json({ monthlyIncome });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
