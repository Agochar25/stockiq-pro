const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerificationEmail = async (name, email, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  await transporter.sendMail({
    from: `"StockIQ Pro" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify your StockIQ Pro account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6366f1; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">StockIQ Pro</h1>
          <p style="color: #e0e7ff; margin: 5px 0;">Smart Inventory Management</p>
        </div>
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #111827;">Hello ${name}!</h2>
          <p style="color: #6b7280;">Thank you for registering. Please verify your email to activate your account.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyUrl}" style="background: #6366f1; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px;">This link expires in 24 hours.</p>
        </div>
      </div>
    `
  });
};

const sendApprovalEmail = async (name, email) => {
  await transporter.sendMail({
    from: `"StockIQ Pro" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your StockIQ Pro account has been approved!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6366f1; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">StockIQ Pro</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #111827;">Hello ${name}!</h2>
          <p style="color: #6b7280;">Your account has been approved! You can now login.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/login" style="background: #6366f1; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Login Now
            </a>
          </div>
        </div>
      </div>
    `
  });
};

module.exports = { sendVerificationEmail, sendApprovalEmail };