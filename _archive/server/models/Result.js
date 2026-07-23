import mongoose from 'mongoose';
import GradeConfig from './GradeConfig.js';

const resultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  semester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  marks: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  grade: {
    type: String
  },
  gradePoint: {
    type: Number
  },
  remark: {
    type: String
  },
  status: {
    type: String,
    enum: ['Pending', 'Published'],
    default: 'Pending'
  },
  publishedDate: {
    type: Date
  },
  approvedBy: {
    type: String, // Name or ID of Admin who approved/uploaded
    trim: true
  }
}, {
  timestamps: true
});

// Calculate grade and grade points before saving
resultSchema.pre('save', async function(next) {
  const marks = this.marks;
  let grade = 'F';
  let gp = 0.0;
  let remark = 'Fail';

  try {
    const config = await GradeConfig.getActiveConfig();
    for (const g of config.grades) {
      if (marks >= g.minMarks) {
        grade = g.grade;
        gp = g.gradePoint;
        remark = g.remark;
        break;
      }
    }
  } catch {
    // Fallback to default scale if config fails
    if (marks >= 80) {
      grade = 'A'; gp = 4.0; remark = 'Excellent';
    } else {
      grade = 'F'; gp = 0.0; remark = 'Fail';
    }
  }

  this.grade = grade;
  this.gradePoint = gp;
  this.remark = remark;

  if (this.isModified('status') && this.status === 'Published' && !this.publishedDate) {
    this.publishedDate = new Date();
  }

  next();
});

// Prevent duplicate entries for the same student, course, and semester
resultSchema.index({ student: 1, semester: 1, course: 1 }, { unique: true });

const Result = mongoose.model('Result', resultSchema);
export default Result;
