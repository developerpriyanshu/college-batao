const ContactMessage = require('../models/ContactMessage');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const canSendEmail = () =>
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS &&
  process.env.EMAIL_USER !== 'test@test.com';

// Email to user — confirmation
const sendUserConfirmation = async ({ name, email, subject, message }) => {
  await transporter.sendMail({
    from: `"CollegeBatao" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `We received your message — CollegeBatao`,
    html: `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:560px;width:100%;">
  <tr>
    <td style="background:linear-gradient(135deg,#1e3a8a,#1d4ed8);padding:32px 40px;text-align:center;">
      <span style="font-size:24px;font-weight:800;color:#fff;">College<span style="color:#93c5fd;">Batao</span></span>
    </td>
  </tr>
  <tr>
    <td style="padding:36px 40px;">
      <h2 style="margin:0 0 12px;font-size:20px;color:#111827;">Hi ${name}, we got your message! ✅</h2>
      <p style="margin:0 0 20px;font-size:14px;color:#6b7280;line-height:1.7;">
        Thank you for reaching out to CollegeBatao. We've received your message and our team will get back to you within <strong>24 hours</strong>.
      </p>
      <div style="background:#f0f7ff;border:1px solid #dbeafe;border-radius:10px;padding:20px;margin-bottom:24px;">
        <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#1e40af;text-transform:uppercase;letter-spacing:0.8px;">Your Message Summary</p>
        <p style="margin:4px 0;font-size:14px;color:#374151;"><strong>Subject:</strong> ${subject}</p>
        <p style="margin:4px 0;font-size:14px;color:#374151;"><strong>Message:</strong> ${message.slice(0, 150)}${message.length > 150 ? '…' : ''}</p>
      </div>
      <p style="margin:0;font-size:14px;color:#6b7280;">
        For urgent queries, call us directly at <strong>+91   </strong> (Mon–Sat, 9 AM–7 PM).
      </p>
    </td>
  </tr>
  <tr>
    <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:20px 40px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} CollegeBatao &nbsp;|&nbsp; collegebatao137@gmail.com &nbsp;|&nbsp; +91 7718039345</p>
    </td>
  </tr>
</table>
</td></tr>
</table>
</body></html>`,
  });
};

// Email to admin — new message alert
const sendAdminAlert = async ({ name, email, phone, subject, message }) => {
  await transporter.sendMail({
    from: `"CollegeBatao Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,
    subject: `📩 New Contact Message: ${subject}`,
    html: `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:560px;width:100%;">
  <tr>
    <td style="background:linear-gradient(135deg,#1e3a8a,#1d4ed8);padding:24px 32px;">
      <p style="margin:0;font-size:12px;color:#93c5fd;font-weight:700;text-transform:uppercase;letter-spacing:1px;">New Contact Message</p>
      <h2 style="margin:6px 0 0;font-size:20px;color:#fff;font-weight:800;">CollegeBatao Admin Alert</h2>
    </td>
  </tr>
  <tr>
    <td style="padding:32px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:20px;">
        <tr><td style="padding:20px;">
          <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;">Sender Details</p>
          ${[
        ['Name', name],
        ['Email', email],
        ['Phone', phone ? `+91 ${phone}` : 'Not provided'],
        ['Subject', subject],
      ].map(([k, v]) => `
          <p style="margin:4px 0;font-size:14px;color:#374151;">
            <span style="color:#6b7280;display:inline-block;min-width:70px;">${k}:</span>
            <strong>${v}</strong>
          </p>`).join('')}
        </td></tr>
      </table>
      <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#374151;">Message:</p>
      <div style="background:#f1f5f9;border-left:4px solid #3b82f6;padding:16px;border-radius:0 8px 8px 0;font-size:14px;color:#374151;line-height:1.6;">
        ${message.replace(/\n/g, '<br/>')}
      </div>
      <div style="margin-top:24px;text-align:center;">
        <a href="http://localhost:3001/messages"
           style="display:inline-block;background:#1e3a8a;color:#fff;text-decoration:none;font-size:13px;font-weight:700;padding:12px 28px;border-radius:8px;">
          View in Admin Panel →
        </a>
      </div>
    </td>
  </tr>
  <tr>
    <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:16px 32px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">Received: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
    </td>
  </tr>
</table>
</td></tr>
</table>
</body></html>`,
  });
};

exports.submit = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }

    // Save to DB
    await ContactMessage.create({ name, email, phone, subject, message });

    // Send emails (non-blocking)
    if (canSendEmail()) {
      Promise.all([
        sendUserConfirmation({ name, email, subject, message }),
        sendAdminAlert({ name, email, phone, subject, message }),
      ]).catch(err => console.error('Contact email error:', err.message));
    } else {
      console.log(`New contact from ${name} (${email}) — Subject: ${subject}`);
    }

    res.status(201).json({
      success: true,
      message: "Message sent! We'll get back to you within 24 hours.",
    });
  } catch (error) {
    console.error('Contact submit:', error);
    res.status(500).json({ success: false, message: 'Failed to send message' });
  }
};