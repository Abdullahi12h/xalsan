import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/student_portal');
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Drop old unique indexes on email that conflict with optional email field
    const db = conn.connection.db;
    try {
      await db.collection('users').dropIndex('email_1');
      console.log('Dropped old unique index on users.email');
    } catch (e) {
      // Index doesn't exist, that's fine
    }
    try {
      await db.collection('students').dropIndex('email_1');
      console.log('Dropped old unique index on students.email');
    } catch (e) {
      // Index doesn't exist, that's fine
    }
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
