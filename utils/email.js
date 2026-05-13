const crypto = require('crypto');
const nodemailer = require('nodemailer');

function generateVerificationToken() {
  return crypto.randomBytes(32).toString('base64url');
}

function buildTransport() {
  return nodemailer.createTransport({
    host: process.env.MAIL_SERVER || 'smtp.gmail.com',
    port: parseInt(process.env.MAIL_PORT || '587', 10),
    secure: false,
    auth: process.env.MAIL_USERNAME
      ? { user: process.env.MAIL_USERNAME, pass: process.env.MAIL_PASSWORD }
      : undefined,
  });
}

async function sendVerificationEmail(user, req) {
  const token = generateVerificationToken();
  user.verification_token = token;
  user.token_expiration = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  const verificationUrl = `${req.protocol}://${req.get('host')}/verify/${token}`;
  const transporter = buildTransport();

  await transporter.sendMail({
    from: process.env.MAIL_DEFAULT_SENDER || process.env.MAIL_USERNAME,
    to: user.email,
    subject: 'Verify Your Email',
    text: `Please click the following link to verify your email:
${verificationUrl}

This link will expire in 24 hours.

Regards,
Task Manager Team
`,
    html: `<p>Please click the following link to verify your email:</p>
<p><a href="${verificationUrl}">${verificationUrl}</a></p>
<p>This link will expire in 24 hours.</p>
<p>Regards,<br>Task Manager Team</p>`,
  });
}

module.exports = { sendVerificationEmail, generateVerificationToken };
