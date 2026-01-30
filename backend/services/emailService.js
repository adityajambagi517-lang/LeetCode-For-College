const nodemailer = require("nodemailer");

// Create transporter only if email credentials are configured
let transporter = null;

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  console.log("✅ Email service initialized");
} else {
  console.log("⚠️  Email service not configured - emails will be logged to console");
}

const sendVerificationEmail = async (email, token, name) => {
  const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;

  if (!transporter) {
    console.log(`📧 [MOCK] Verification email for ${email}:`);
    console.log(`   Name: ${name}`);
    console.log(`   Verification link: ${verificationUrl}`);
    return;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Your Email - Coding Platform",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome ${name}!</h2>
        <p>Thank you for registering on our Coding Platform.</p>
        <p>Please click the button below to verify your email address:</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">
          Verify Email
        </a>
        <p>Or copy and paste this link into your browser:</p>
        <p style="color: #666;">${verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}`);
  } catch (error) {
    console.error("❌ Error sending verification email:", error);
    throw new Error("Failed to send verification email");
  }
};

const sendPaymentConfirmation = async (email, name, amount) => {
  if (!transporter) {
    console.log(`📧 [MOCK] Payment confirmation for ${email}: ₹${amount}`);
    return;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Payment Successful - Coding Platform",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Payment Confirmed!</h2>
        <p>Hi ${name},</p>
        <p>Your payment of <strong>₹${amount}</strong> has been successfully processed.</p>
        <p>You now have full access to the coding platform. Start solving problems and earn rewards!</p>
        <p>Happy coding! 🚀</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending payment confirmation:", error);
  }
};

const sendRewardNotification = async (email, name, amount, problemTitle) => {
  if (!transporter) {
    console.log(`📧 [MOCK] Reward notification for ${email}: ₹${amount} for ${problemTitle}`);
    return;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "🎉 You Earned a Reward!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Congratulations ${name}! 🎉</h2>
        <p>You've successfully solved the problem: <strong>${problemTitle}</strong></p>
        <p>You've earned: <strong>₹${amount}</strong></p>
        <p>Your new wallet balance has been updated. Keep solving problems to earn more!</p>
        <p>Keep up the great work! 💪</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending reward notification:", error);
  }
};

module.exports = {
  sendVerificationEmail,
  sendPaymentConfirmation,
  sendRewardNotification
};
