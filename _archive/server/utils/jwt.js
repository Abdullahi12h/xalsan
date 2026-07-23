import jwt from 'jsonwebtoken';

export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET || 'student_result_portal_access_token_secret_key_2026_xyz',
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRE || '15m' }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'student_result_portal_refresh_token_secret_key_2026_xyz',
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d' }
  );
};
