import SystemSettings from '../models/SystemSettings.js';

// Get system lock status and notice settings
export const getSystemStatus = async (req, res, next) => {
  try {
    let settings = await SystemSettings.findOne();
    if (!settings) {
      settings = await SystemSettings.create({
        isSystemLocked: false,
        lockMessage: "Fadlan iska bixi lacagta bisha kuna tuur lambarkaan *712*616913269*#",
        paymentNumber: "*712*616913269*#"
      });
    }

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
};

// Toggle system lock and update custom message / USSD payment number
export const toggleSystemLock = async (req, res, next) => {
  try {
    const { isSystemLocked, lockMessage, paymentNumber } = req.body;

    let settings = await SystemSettings.findOne();
    if (!settings) {
      settings = new SystemSettings();
    }

    if (typeof isSystemLocked === 'boolean') {
      settings.isSystemLocked = isSystemLocked;
      settings.lockDate = isSystemLocked ? new Date() : null;
    }

    if (lockMessage) {
      settings.lockMessage = lockMessage;
    }

    if (paymentNumber) {
      settings.paymentNumber = paymentNumber;
    }

    await settings.save();

    res.status(200).json({
      success: true,
      message: settings.isSystemLocked 
        ? 'System-ka waa la xirey bisha dhamaatideeda darteed' 
        : 'System-ka waa la furay',
      data: settings
    });
  } catch (error) {
    next(error);
  }
};
