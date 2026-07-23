import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Semester from '../models/Semester.js';
import Result from '../models/Result.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/student_portal');
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    console.log('Clearing database...');
    await User.deleteMany({});
    await Admin.deleteMany({});
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    await Department.deleteMany({});
    await Course.deleteMany({});
    await Semester.deleteMany({});
    await Result.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});

    console.log('Inserting seed data...');

    // 1. Create Manager User & Profile (Has exclusive system locking privilege)
    const managerUser = new User({
      username: 'manager',
      email: 'manager@portal.com',
      password: 'manager@123',
      role: 'manager'
    });
    await managerUser.save();

    const managerProfile = new Admin({
      user: managerUser._id,
      fullName: 'Manager (System Director)',
      email: 'manager@portal.com',
      phone: '+252 61 5000000',
      profilePhoto: ''
    });
    await managerProfile.save();
    console.log('Manager account created: manager / manager@123');

    // 1b. Create Standard Admin User & Profile
    const adminUser = new User({
      username: 'admin',
      email: 'admin@portal.com',
      password: 'admin@123',
      role: 'admin'
    });
    await adminUser.save();

    const adminProfile = new Admin({
      user: adminUser._id,
      fullName: 'Dr. Sarah Connor (Admin Staff)',
      email: 'admin@portal.com',
      phone: '+1 (555) 0199',
      profilePhoto: ''
    });
    await adminProfile.save();
    console.log('Admin account created: admin / Admin@123');

    // 2. Create Faculties
    const facultyScience = await Faculty.create({
      name: 'Faculty of Science',
      description: 'Natural and mathematical sciences research & teaching',
      dean: 'Prof. Charles Xavier'
    });

    const facultyEng = await Faculty.create({
      name: 'Faculty of Engineering',
      description: 'Practical technology and design development research',
      dean: 'Dr. Tony Stark'
    });
    console.log('Faculties created');

    // 3. Create Departments
    const deptCS = await Department.create({
      name: 'Computer Science & IT',
      faculty: facultyScience._id,
      hod: 'Dr. Alan Turing'
    });

    const deptMath = await Department.create({
      name: 'Mathematics',
      faculty: facultyScience._id,
      hod: 'Dr. Ada Lovelace'
    });

    const deptEE = await Department.create({
      name: 'Electrical Engineering',
      faculty: facultyEng._id,
      hod: 'Prof. Nikola Tesla'
    });
    console.log('Departments created');

    // 4. Create Semesters
    const sem1 = new Semester({
      name: 'Semester 1',
      academicYear: '2025-2026',
      startDate: new Date('2025-09-01'),
      endDate: new Date('2026-01-15'),
      isCurrent: false
    });
    await sem1.save();

    const sem2 = new Semester({
      name: 'Semester 2',
      academicYear: '2025-2026',
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-06-15'),
      isCurrent: true // Mark current active semester
    });
    await sem2.save();
    console.log('Semesters created');

    // 5. Create Courses
    const cs101 = await Course.create({
      code: 'CS101',
      name: 'Introduction to Programming',
      creditHours: 3,
      semester: sem1._id,
      department: deptCS._id,
      faculty: facultyScience._id,
      lecturer: 'Dr. Grace Hopper'
    });

    const cs102 = await Course.create({
      code: 'CS102',
      name: 'Data Structures & Algorithms',
      creditHours: 4,
      semester: sem2._id,
      department: deptCS._id,
      faculty: facultyScience._id,
      lecturer: 'Dr. Donald Knuth'
    });

    const math101 = await Course.create({
      code: 'MATH101',
      name: 'Calculus I',
      creditHours: 3,
      semester: sem1._id,
      department: deptMath._id,
      faculty: facultyScience._id,
      lecturer: 'Prof. Isaac Newton'
    });

    const ee101 = await Course.create({
      code: 'EE101',
      name: 'Basic Circuit Theory',
      creditHours: 3,
      semester: sem2._id,
      department: deptEE._id,
      faculty: facultyEng._id,
      lecturer: 'Prof. Michael Faraday'
    });
    console.log('Courses created');

    // 6. Create Students
    // Student 1 (Jane Doe)
    const stuUser1 = new User({
      username: 'jane',
      email: 'jane@portal.com',
      studentId: 'STU001',
      password: 'Student@123',
      role: 'student'
    });
    await stuUser1.save();

    const student1 = new Student({
      user: stuUser1._id,
      studentId: 'STU001',
      regNumber: 'REG2025001',
      fullName: 'Jane Doe',
      gender: 'Female',
      dob: new Date('2005-04-12'),
      email: 'jane@portal.com',
      phone: '+1 (555) 0122',
      faculty: facultyScience._id,
      department: deptCS._id,
      program: 'B.Sc. Computer Science',
      admissionYear: 2025,
      address: '221B Baker St, London',
      emergencyContact: {
        name: 'John Doe',
        relationship: 'Father',
        phone: '+1 (555) 0123'
      }
    });
    await student1.save();

    // Student 2 (John Smith)
    const stuUser2 = new User({
      username: 'john',
      email: 'john@portal.com',
      studentId: 'STU002',
      password: 'Student@123',
      role: 'student'
    });
    await stuUser2.save();

    const student2 = new Student({
      user: stuUser2._id,
      studentId: 'STU002',
      regNumber: 'REG2025002',
      fullName: 'John Smith',
      gender: 'Male',
      dob: new Date('2004-09-25'),
      email: 'john@portal.com',
      phone: '+1 (555) 0155',
      faculty: facultyEng._id,
      department: deptEE._id,
      program: 'B.Sc. Electrical Engineering',
      admissionYear: 2025,
      address: '742 Evergreen Terrace, Springfield',
      emergencyContact: {
        name: 'Mary Smith',
        relationship: 'Mother',
        phone: '+1 (555) 0156'
      }
    });
    await student2.save();
    console.log('Students created: jane@portal.com / john@portal.com (Password: Student@123)');

    // 7. Create Results
    // Jane Doe Semester 1 Results (Published)
    const res1 = new Result({
      student: student1._id,
      semester: sem1._id,
      course: cs101._id,
      marks: 85, // Grade: A (4.0)
      status: 'Published',
      publishedDate: new Date('2026-01-20'),
      approvedBy: 'admin@portal.com'
    });
    await res1.save();

    const res2 = new Result({
      student: student1._id,
      semester: sem1._id,
      course: math101._id,
      marks: 72, // Grade: B (3.0)
      status: 'Published',
      publishedDate: new Date('2026-01-20'),
      approvedBy: 'admin@portal.com'
    });
    await res2.save();

    // Jane Doe Semester 2 Results (Pending / Unpublished & Published mix)
    const res3 = new Result({
      student: student1._id,
      semester: sem2._id,
      course: cs102._id,
      marks: 78, // Grade: B+ (3.5)
      status: 'Published',
      publishedDate: new Date('2026-06-25'),
      approvedBy: 'admin@portal.com'
    });
    await res3.save();

    const res4 = new Result({
      student: student1._id,
      semester: sem2._id,
      course: ee101._id,
      marks: 42, // Grade: F (0.0) - Fail!
      status: 'Published',
      publishedDate: new Date('2026-06-25'),
      approvedBy: 'admin@portal.com'
    });
    await res4.save();

    // John Smith Semester 2 Results (Pending / Unpublished)
    const res5 = new Result({
      student: student2._id,
      semester: sem2._id,
      course: ee101._id,
      marks: 64, // Grade: C (2.0)
      status: 'Pending',
      approvedBy: 'admin@portal.com'
    });
    await res5.save();

    console.log('Results created');

    // Create a mock notification
    await Notification.create({
      recipient: stuUser1._id,
      title: 'Welcome to Student Result Portal',
      message: 'Hello Jane, your student profile has been set up successfully. Feel free to view your semesters transcripts.',
      type: 'General'
    });

    console.log('Database successfully seeded!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding Error:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedDB();
