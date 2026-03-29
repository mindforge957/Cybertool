const nodemailer = require('nodemailer');

/**
 * Email Service
 * Sends simulation links and notifications via Gmail SMTP (or console in dev).
 */

// Create transporter
const createTransporter = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'your-16-letter-app-password') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return null; // No transporter if credentials aren't set
};

/**
 * Send simulation link via email
 * @param {string} to - Recipient email
 * @param {string} simulationTitle - Title of the simulation
 * @param {string} link - The shareable simulation link
 * @param {string} orgName - Organization name
 */
const sendSimulationEmail = async (to, simulationTitle, link, orgName) => {
  const transporter = createTransporter();
  const fullLink = `${process.env.CLIENT_URL || 'http://localhost:5173'}/sim/${link}`;

  if (!transporter) {
    console.log('📧 [DEV MODE] Email would be sent to:', to);
    console.log('  Subject: Cybersecurity Awareness Training');
    console.log('  Link:', fullLink);
    return { success: true, mode: 'dev' };
  }

  const mailOptions = {
    from: `"SecureLab Pro" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${orgName} - Cybersecurity Awareness Training`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e2e8f0; padding: 40px; border-radius: 12px;">
        <h1 style="color: #00f0ff; text-align: center;">🛡️ SecureLab Pro</h1>
        <h2 style="text-align: center; color: #ffffff;">${simulationTitle}</h2>
        <p style="color: #94a3b8; text-align: center;">You've been invited to participate in a cybersecurity awareness training simulation by <strong>${orgName}</strong>.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${fullLink}" style="background: linear-gradient(135deg, #00f0ff, #39ff14); color: #000; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">Start Training</a>
        </div>
        <p style="color: #64748b; font-size: 12px; text-align: center;">⚠️ This is a legitimate cybersecurity awareness training simulation. No malicious activity is involved.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, mode: 'production' };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendSimulationEmail };
