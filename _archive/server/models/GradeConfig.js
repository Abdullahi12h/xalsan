import mongoose from 'mongoose';

const gradeConfigSchema = new mongoose.Schema({
  grades: [
    {
      grade: { type: String, required: true },
      minMarks: { type: Number, required: true },
      gradePoint: { type: Number, required: true },
      remark: { type: String, required: true },
      isPass: { type: Boolean, default: true },
      color: { type: String, default: '#31B057' },
    },
  ],
  passingMarks: { type: Number, default: 80 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

gradeConfigSchema.statics.getDefaultConfig = function () {
  return {
    grades: [
      { grade: 'A+', minMarks: 90, gradePoint: 4.0, remark: 'Excellent', isPass: true, color: '#004D00' },
      { grade: 'A', minMarks: 80, gradePoint: 4.0, remark: 'Excellent', isPass: true, color: '#38C65B' },
      { grade: 'F', minMarks: 0, gradePoint: 0.0, remark: 'Fail', isPass: false, color: '#ef4444' },
    ],
    passingMarks: 80,
  };
};

gradeConfigSchema.statics.getActiveConfig = async function () {
  let config = await this.findOne().sort({ createdAt: -1 });
  if (!config) {
    const defaultData = this.getDefaultConfig();
    config = await this.create({
      grades: defaultData.grades,
      passingMarks: defaultData.passingMarks,
    });
  }
  return config;
};

gradeConfigSchema.statics.calculateGrade = async function (marks) {
  const config = await this.getActiveConfig();
  for (const g of config.grades) {
    if (marks >= g.minMarks) {
      return {
        grade: g.grade,
        gradePoint: g.gradePoint,
        remark: g.remark,
        isPass: g.isPass,
      };
    }
  }
  const lastGrade = config.grades[config.grades.length - 1];
  return {
    grade: lastGrade.grade,
    gradePoint: lastGrade.gradePoint,
    remark: lastGrade.remark,
    isPass: lastGrade.isPass,
  };
};

const GradeConfig = mongoose.model('GradeConfig', gradeConfigSchema);
export default GradeConfig;
