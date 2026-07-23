import { Response } from 'express';
import { TenantRequest } from '../middleware/tenant';
import { prisma } from '../utils/prisma';

export const getAttendance = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { date, shift, classGrade } = req.query;

    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const session = await prisma.attendanceSession.findFirst({
      where: {
        schoolId,
        shift: (shift as any) || 'AFTERNOON',
        classGrade: (classGrade as string) || 'General',
        date: {
          gte: targetDate,
          lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        records: {
          include: { student: true },
        },
      },
    });

    res.json(session || null);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const saveAttendance = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { date, shift, classGrade, records } = req.body;
    // records = [{ studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' }]

    if (!shift || !records || !Array.isArray(records)) {
      res.status(400).json({ error: 'Shift and records array are required' });
      return;
    }

    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Upsert session
    let session = await prisma.attendanceSession.findFirst({
      where: {
        schoolId,
        shift,
        classGrade: classGrade || 'General',
        date: {
          gte: targetDate,
          lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    if (!session) {
      session = await prisma.attendanceSession.create({
        data: {
          schoolId,
          date: targetDate,
          shift,
          classGrade: classGrade || 'General',
          createdById: req.user?.userId,
        },
      });
    }

    // Save/Update records
    for (const rec of records) {
      await prisma.attendanceRecord.upsert({
        where: {
          sessionId_studentId: {
            sessionId: session.id,
            studentId: rec.studentId,
          },
        },
        update: { status: rec.status },
        create: {
          sessionId: session.id,
          studentId: rec.studentId,
          status: rec.status,
        },
      });
    }

    res.json({ message: 'Attendance saved successfully', sessionId: session.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAttendanceReport = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId!;
    const { month, year } = req.query;

    const m = month ? parseInt(month as string) : new Date().getMonth() + 1;
    const y = year ? parseInt(year as string) : new Date().getFullYear();

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const sessions = await prisma.attendanceSession.findMany({
      where: {
        schoolId,
        date: { gte: startDate, lte: endDate },
      },
      include: {
        records: {
          include: { student: true },
        },
      },
    });

    const students = await prisma.student.findMany({
      where: { schoolId, status: 'ACTIVE' },
    });

    const report = students.map((student) => {
      let present = 0;
      let absent = 0;
      let late = 0;
      let total = 0;

      sessions.forEach((s) => {
        const rec = s.records.find((r) => r.studentId === student.id);
        if (rec) {
          total++;
          if (rec.status === 'PRESENT') present++;
          if (rec.status === 'ABSENT') absent++;
          if (rec.status === 'LATE') late++;
        }
      });

      const percentage = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;

      return {
        student,
        present,
        absent,
        late,
        totalSessions: total,
        percentage,
      };
    });

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
