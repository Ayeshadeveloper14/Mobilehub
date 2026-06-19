// Email service mock simulation
export const sendEmail = async (to, subject, body) => {
  console.log(`Sending email dispatch to: ${to}`);
  console.log(`Subject: ${subject}`);
  return {
    success: true,
    messageId: "MSG-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    sentAt: new Date().toISOString()
  };
};

export default {
  sendEmail
};
