import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  dean: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const Faculty = mongoose.model('Faculty', facultySchema);
export default Faculty;
