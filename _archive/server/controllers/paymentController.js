import Payment from '../models/Payment.js';
import Student from '../models/Student.js';

// Record payment for a student
export const recordPayment = async (req, res, next) => {
  try {
    const { studentId, amount, month, paymentMethod, referenceNo, remarks } = req.body;

    if (!studentId || !amount) {
      return res.status(400).json({ success: false, message: 'Student ID and amount are required' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount' });
    }

    const payment = await Payment.create({
      student: student._id,
      amount: numericAmount,
      month: month || new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      paymentMethod: paymentMethod || 'EVC Plus',
      referenceNo: referenceNo || '',
      remarks: remarks || ''
    });

    // Update student paidAmount & balance
    student.paidAmount = (student.paidAmount || 0) + numericAmount;
    student.balance = Math.max(0, (student.tuitionFee || 0) - student.paidAmount);
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Lacagbixinta si guul leh ayaa loo diiwaan geliyay',
      data: payment,
      studentSummary: {
        tuitionFee: student.tuitionFee,
        paidAmount: student.paidAmount,
        balance: student.balance
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update student tuition fee target
export const updateStudentTuitionFee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { tuitionFee } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const fee = parseFloat(tuitionFee) || 0;
    student.tuitionFee = fee;
    student.balance = Math.max(0, fee - (student.paidAmount || 0));
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Lacagta guud ee ardayga waa loo cusbooneysiiyay',
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// Get payment summary & list of all students with balances
export const getPaymentsSummary = async (req, res, next) => {
  try {
    const students = await Student.find()
      .populate('faculty', 'name')
      .populate('department', 'name')
      .sort({ fullName: 1 });

    const payments = await Payment.find()
      .populate('student', 'fullName studentId regNumber')
      .sort({ paymentDate: -1 });

    const totalExpected = students.reduce((sum, s) => sum + (s.tuitionFee || 0), 0);
    const totalCollected = students.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    const totalOutstanding = students.reduce((sum, s) => sum + (s.balance || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalExpected,
          totalCollected,
          totalOutstanding,
          totalStudents: students.length
        },
        students,
        payments
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single student payment history
export const getStudentPayments = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const payments = await Payment.find({ student: student._id }).sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        student,
        payments
      }
    });
  } catch (error) {
    next(error);
  }
};
