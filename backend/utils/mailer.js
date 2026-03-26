const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const isEmailConfigured = () =>
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS &&
  process.env.EMAIL_USER !== 'test@test.com';

// ── OTP Email ──────────────────────────────────────────────────
const sendOTPEmail = async ({ name, email, otp }) => {
  console.log(`\n=============================`);
  console.log(`OTP for ${email}: ${otp}`);
  console.log(`=============================\n`);

  if (!isEmailConfigured()) {
    console.log('Email not configured — OTP logged above for testing');
    return;
  }

  await transporter.sendMail({
    from: `"CollegeBatao" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `${otp} is your CollegeBatao verification code`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:480px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 100%);padding:36px 40px;text-align:center;">
            <span style="font-size:26px;font-weight:800;color:#fff;">College<span style="color:#93c5fd;">Batao</span></span>
            <p style="margin:12px 0 0;color:#bfdbfe;font-size:14px;">Email Verification</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="margin:0 0 8px;font-size:16px;color:#374151;">Hi <strong>${name}</strong>,</p>
            <p style="margin:0 0 28px;font-size:15px;color:#6b7280;line-height:1.6;">
              Use the verification code below to complete your registration. This code expires in <strong>10 minutes</strong>.
            </p>
            <div style="background:#eff6ff;border:2px dashed #3b82f6;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#1d4ed8;text-transform:uppercase;letter-spacing:1px;">Your Verification Code</p>
              <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:10px;color:#1e3a8a;font-family:monospace;">${otp}</p>
            </div>
            <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">Never share this code with anyone. Expires in 10 minutes.</p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} CollegeBatao &nbsp;|&nbsp; +91 7718039345</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
  console.log(`OTP email sent to ${email}`);
};

// ── Welcome Email ──────────────────────────────────────────────
const sendWelcomeEmail = async ({ name, email, phone }) => {
  if (!isEmailConfigured()) return;
  try {
    await transporter.sendMail({
      from: `"CollegeBatao" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎓 Welcome to CollegeBatao — Your College Journey Starts Here!',
      html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:600px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 100%);padding:40px 48px;text-align:center;">
            <span style="font-size:28px;font-weight:800;color:#fff;">College<span style="color:#93c5fd;">Batao</span></span>
            <h1 style="margin:16px 0 0;font-size:22px;font-weight:700;color:#fff;">Welcome aboard, ${name}! 🎉</h1>
            <p style="margin:10px 0 0;color:#bfdbfe;font-size:14px;">Your account has been verified and created successfully.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 48px;">
            <p style="margin:0 0 24px;font-size:15px;color:#374151;line-height:1.7;">Hi <strong>${name}</strong>, thank you for joining <strong>CollegeBatao</strong>!</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f7ff;border:1px solid #dbeafe;border-radius:12px;margin-bottom:28px;">
              <tr><td style="padding:24px 28px;">
                <p style="margin:0 0 14px;font-size:12px;font-weight:700;color:#1e40af;text-transform:uppercase;letter-spacing:0.8px;">Your Account Details</p>
                <p style="margin:4px 0;font-size:14px;color:#374151;"><span style="color:#6b7280;display:inline-block;width:80px;">Name</span> <strong>${name}</strong></p>
                <p style="margin:4px 0;font-size:14px;color:#374151;"><span style="color:#6b7280;display:inline-block;width:80px;">Email</span> <strong>${email}</strong></p>
                <p style="margin:4px 0;font-size:14px;color:#374151;"><span style="color:#6b7280;display:inline-block;width:80px;">Phone</span> <strong>+91 ${phone}</strong></p>
              </td></tr>
            </table>
            <div style="text-align:center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/colleges"
                style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#1d4ed8);color:#fff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 36px;border-radius:10px;">
                Explore Colleges →
              </a>
            </div>
          </td>
        </tr>
        <tr>
          <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 48px;text-align:center;">
            <p style="margin:0;font-size:13px;color:#6b7280;">📞 +91 7718039345 &nbsp;|&nbsp; ✉️ collegebatao137@gmail.com</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
    console.log(`Welcome email sent to ${email}`);
  } catch (err) {
    console.error('Welcome email error:', err.message);
  }
};

// ── Admin Reset Password Email ─────────────────────────────────
const sendResetPasswordEmail = async ({ name, email, resetURL }) => {
  if (!isEmailConfigured()) {
    console.log(`\n[DEV] Admin reset URL for ${email}:\n${resetURL}\n`);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"CollegeBatao Admin" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your CollegeBatao Admin Password',
      html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:480px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 100%);padding:36px 40px;text-align:center;">
            <span style="font-size:26px;font-weight:800;color:#fff;">College<span style="color:#93c5fd;">Batao</span></span>
            <p style="margin:12px 0 0;color:#bfdbfe;font-size:14px;">Admin Panel — Password Reset</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="margin:0 0 8px;font-size:16px;color:#374151;">Hi <strong>${name}</strong>,</p>
            <p style="margin:0 0 28px;font-size:15px;color:#6b7280;line-height:1.6;">
              We received a request to reset your admin password. This link expires in <strong>15 minutes</strong>.
            </p>
            <div style="text-align:center;margin-bottom:28px;">
              <a href="${resetURL}" style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#1d4ed8);color:#fff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 36px;border-radius:10px;">
                Reset Password →
              </a>
            </div>
            <p style="margin:0 0 12px;font-size:13px;color:#9ca3af;text-align:center;">Or copy this link:</p>
            <p style="margin:0;font-size:12px;color:#6b7280;word-break:break-all;text-align:center;background:#f9fafb;padding:12px;border-radius:8px;">${resetURL}</p>
            <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;text-align:center;">If you did not request this, please ignore this email.</p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} CollegeBatao Admin &nbsp;|&nbsp; Expires in 15 minutes</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
    console.log(`Admin reset email sent to ${email}`);
  } catch (err) {
    console.error('Admin reset email error:', err.message);
    throw err;
  }
};

// ── User Reset Password Email ──────────────────────────────────
const sendUserResetPasswordEmail = async ({ name, email, resetURL }) => {
  if (!isEmailConfigured()) {
    console.log(`\n[DEV] User reset URL for ${email}:\n${resetURL}\n`);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"CollegeBatao" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your CollegeBatao Password',
      html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:480px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 100%);padding:36px 40px;text-align:center;">
            <span style="font-size:26px;font-weight:800;color:#fff;">College<span style="color:#93c5fd;">Batao</span></span>
            <p style="margin:12px 0 0;color:#bfdbfe;font-size:14px;">Password Reset Request</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="margin:0 0 8px;font-size:16px;color:#374151;">Hi <strong>${name}</strong>,</p>
            <p style="margin:0 0 28px;font-size:15px;color:#6b7280;line-height:1.6;">
              We received a request to reset your CollegeBatao password. Click the button below to set a new password.
              This link expires in <strong>15 minutes</strong>.
            </p>
            <div style="text-align:center;margin-bottom:28px;">
              <a href="${resetURL}" style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#1d4ed8);color:#fff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 36px;border-radius:10px;">
                Reset Password →
              </a>
            </div>
            <p style="margin:0 0 12px;font-size:13px;color:#9ca3af;text-align:center;">Or copy this link:</p>
            <p style="margin:0;font-size:12px;color:#6b7280;word-break:break-all;text-align:center;background:#f9fafb;padding:12px;border-radius:8px;">${resetURL}</p>
            <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;text-align:center;">If you did not request this, you can safely ignore this email.</p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} CollegeBatao &nbsp;|&nbsp; +91 7718039345</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
    console.log(`User reset email sent to ${email}`);
  } catch (err) {
    console.error('User reset email error:', err.message);
    throw err;
  }
};

module.exports = { sendOTPEmail, sendWelcomeEmail, sendResetPasswordEmail, sendUserResetPasswordEmail };