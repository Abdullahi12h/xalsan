import mongoose from 'mongoose';

const systemSettingsSchema = new mongoose.Schema({
  isSystemLocked: {
    type: Boolean,
    default: false
  },
  lockMessage: {
    type: String,
    default: "Fadlan iska bixi lacagta bisha kuna tuur lambarkaan *712*616913269*#"
  },
  paymentNumber: {
    type: String,
    default: "*712*616913269*#"
  },
  lockDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
export default SystemSettings;
