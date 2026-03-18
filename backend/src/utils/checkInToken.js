const crypto = require('crypto');

const getSecret = () => process.env.CHECKIN_TOKEN_SECRET || process.env.JWT_SECRET || 'change_me';
const getPreviousSecret = () => process.env.CHECKIN_TOKEN_SECRET_PREVIOUS || null;

const createCheckInToken = (ticketId) => {
  if (!ticketId) return '';
  return crypto.createHmac('sha256', getSecret()).update(String(ticketId)).digest('hex');
};

const verifyCheckInToken = (ticketId, token) => {
  if (!ticketId || !token) return false;
  const secrets = [getSecret(), getPreviousSecret()].filter(Boolean);
  const provided = Buffer.from(String(token));

  return secrets.some((secret) => {
    const expected = crypto.createHmac('sha256', secret).update(String(ticketId)).digest('hex');
    try {
      return crypto.timingSafeEqual(Buffer.from(expected), provided);
    } catch {
      return false;
    }
  });
};

module.exports = { createCheckInToken, verifyCheckInToken };

