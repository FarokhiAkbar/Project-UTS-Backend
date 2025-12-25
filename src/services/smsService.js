// services/smsService.js
require('dotenv').config();

// Service untuk mengirim SMS (simulasi untuk development)
exports.sendSMS = async (phoneNumber, message) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`
==========================================
[DEV MODE] SIMULATED SMS TO ${phoneNumber}
------------------------------------------
${message}
==========================================
`);
    return true;
  }

  // TODO: Implement real SMS service for production (Twilio, Vonage, etc.)
  console.log('Production SMS service not implemented yet');
  return true;
};