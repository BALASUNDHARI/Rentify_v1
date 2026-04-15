const nodemailer = require('nodemailer');

function getMailConfig() {
  const config = {
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
  };

  const missing = ['host', 'user', 'pass', 'from'].filter(key => !config[key]);
  if (missing.length) {
    throw new Error(`Email service is not configured. Missing: ${missing.join(', ')}`);
  }

  return config;
}

async function sendMail({ to, subject, html }) {
  const config = getMailConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  await transporter.sendMail({
    from: config.from,
    to,
    subject,
    html,
  });
}

async function sendBookingRequestEmail(owner, renter, rental, dates) {
  await sendMail({
    to: owner.email,
    subject: `New Rental Request: ${rental.title}`,
    html: `
      <h2>Hello ${owner.name},</h2>
      <p><strong>${renter.name}</strong> has placed a request to rent your <strong>${rental.title}</strong>.</p>
      <p><strong>Dates:</strong> ${new Date(dates.fromDate).toLocaleDateString()} to ${new Date(dates.toDate).toLocaleDateString()}</p>
      <p>Log in to your Rentify Dashboard to approve the request and start a chat to finalize handover details.</p>
    `,
  });
}

async function sendBookingStatusEmail(renter, owner, rental, status) {
  const statusText = status === 'active' ? 'APPROVED' : status.toUpperCase();

  await sendMail({
    to: renter.email,
    subject: `Rental Request ${statusText}: ${rental.title}`,
    html: `
      <h2>Hello ${renter.name},</h2>
      <p>Your request to rent <strong>${rental.title}</strong> has been <strong>${statusText}</strong> by the owner.</p>
      <p>Log in to your Rentify Dashboard to check the status or chat with the owner.</p>
    `,
  });
}

async function sendPasswordResetEmail(user, resetUrl) {
  await sendMail({
    to: user.email,
    subject: 'Reset your Rentify password',
    html: `
      <h2>Hello ${user.name},</h2>
      <p>We received a request to reset your Rentify password.</p>
      <p>This link stays active for 15 minutes:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request this change, you can ignore this email.</p>
    `,
  });
}

async function sendVerificationOtpEmail(user, otp) {
  await sendMail({
    to: user.email,
    subject: 'Verify your Rentify account',
    html: `
      <h2>Hello ${user.name},</h2>
      <p>Welcome to Rentify. Use the OTP below to verify your campus email:</p>
      <div style="font-size: 28px; font-weight: 700; letter-spacing: 6px; margin: 18px 0;">${otp}</div>
      <p>This OTP expires in 5 minutes.</p>
      <p>If you did not create this account, you can ignore this email.</p>
    `,
  });
}

module.exports = {
  sendBookingRequestEmail,
  sendBookingStatusEmail,
  sendPasswordResetEmail,
  sendVerificationOtpEmail,
};
