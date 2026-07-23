import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

// Mark attendance for multiple students
export const markAttendance = async (req, res, next) => {
  try {
    const { date, course, records } = req.body;
    // records: [{ studentId, status, remarks }]

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or empty attendance records' });
    }

    const attendanceDate = date ? new Date(date) : new Date();

    const createdRecords = [];
    for (const record of records) {
      // Upsert attendance for student on this date (and course if applicable)
      const query = {
        student: record.studentId,
        date: {
          $gte: new Date(attendanceDate.setHours(0, 0, 0, 0)),
          $lte: new Date(attendanceDate.setHours(23, 59, 59, 999))
        }
      };
      if (course) query.course = course;

      const updated = await Attendance.findOneAndUpdate(
        query,
        {
          student: record.studentId,
          course: course || null,
          date: attendanceDate,
          status: record.status || 'Present',
          remarks: record.remarks || ''
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      createdRecords.push(updated);
    }

    res.status(200).json({
      success: true,
      message: 'Taloogada (Attendance) waa la xareeyay si guul leh',
      count: createdRecords.length,
      data: createdRecords
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance logs
export const getAttendance = async (req, res, next) => {
  try {
    const { date, course, studentId } = req.query;

    const query = {};
    if (date) {
      const queryDate = new Date(date);
      query.date = {
        $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
        $lte: new Date(queryDate.setHours(23, 59, 59, 999))
      };
    }
    if (course) query.course = course;
    if (studentId) query.student = studentId;

    const attendance = await Attendance.find(query)
      .populate('student', 'fullName studentId regNumber')
      .populate('course', 'name code')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    next(error);
  }
};

// Get single student attendance report
export const getStudentAttendanceReport = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const records = await Attendance.find({ student: studentId })
      .populate('course', 'name code')
      .sort({ date: -1 });

    const totalDays = records.length;
    const presentCount = records.filter(r => r.status === 'Present').length;
    const absentCount = records.filter(r => r.status === 'Absent').length;
    const lateCount = records.filter(r => r.status === 'Late').length;
    const excusedCount = records.filter(r => r.status === 'Excused').length;

    const percentage = totalDays > 0 ? Math.round(((presentCount + lateCount) / totalDays) * 100) : 100;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalDays,
          presentCount,
          absentCount,
          lateCount,
          excusedCount,
          percentage
        },
        records
      }
    });
  } catch (error) {
    next(error);
  }
};
