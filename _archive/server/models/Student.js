import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  regNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: false,
    default: 'Male'
  },
  dob: {
    type: Date,
    required: false
  },
  email: {
    type: String,
    required: false,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: false,
    default: null
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: false,
    default: null
  },
  program: {
    type: String,
    required: false,
    trim: true,
    default: 'General'
  },
  admissionYear: {
    type: Number,
    required: false,
    default: new Date().getFullYear()
  },
  graduationYear: {
    type: Number
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Graduated', 'Withdrawn', 'Probation'],
    default: 'Active'
  },
  address: {
    type: String,
    trim: true
  },
  emergencyContact: {
    name: { type: String, required: false, default: '' },
    relationship: { type: String, required: false, default: '' },
    phone: { type: String, required: false, default: '' }
  },
  profilePhoto: {
    type: String,
    default: ''
  },
  tuitionFee: {
    type: Number,
    default: 0
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  balance: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Student = mongoose.model('Student', studentSchema);
export default Student;
