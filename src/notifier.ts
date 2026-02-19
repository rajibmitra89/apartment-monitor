import nodemailer from 'nodemailer';
import { DenUnit, formatUnitSummary } from './parser.js';

interface EmailConfig {
  user: string;
  pass: string;
  to: string;
}

function getEmailConfig(): EmailConfig {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const to = process.env.NOTIFY_EMAIL;

  if (!user || !pass || !to) {
    throw new Error(
      'Missing email configuration. Set EMAIL_USER, EMAIL_PASS, and NOTIFY_EMAIL environment variables.'
    );
  }

  return { user, pass, to };
}

export async function sendNotification(newUnits: DenUnit[]): Promise<void> {
  if (newUnits.length === 0) {
    console.log('No new DEN units to notify about');
    return;
  }

  const config = getEmailConfig();

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const unitList = newUnits
    .map(unit => `• ${formatUnitSummary(unit)}`)
    .join('\n');

  const htmlUnitList = newUnits
    .map(unit => `<li><strong>${formatUnitSummary(unit)}</strong></li>`)
    .join('\n');

  const apartmentUrl = 'https://www.equityapartments.com/new-york-city/brooklyn/the-brooklyner-apartments#unit-availability-tile';

  const mailOptions = {
    from: config.user,
    to: config.to,
    subject: `🏠 ${newUnits.length} New DEN Unit${newUnits.length > 1 ? 's' : ''} at The Brooklyner!`,
    text: `
New DEN units available at The Brooklyner!

${unitList}

View listings: ${apartmentUrl}

---
This is an automated notification from your apartment monitor.
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .unit-list { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .cta { display: inline-block; background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🏠 New DEN Unit${newUnits.length > 1 ? 's' : ''} Available!</h1>
  </div>
  <div class="content">
    <p>Great news! ${newUnits.length} new unit${newUnits.length > 1 ? 's' : ''} with a <strong>DEN</strong> ${newUnits.length > 1 ? 'are' : 'is'} now available at The Brooklyner:</p>

    <div class="unit-list">
      <ul>
        ${htmlUnitList}
      </ul>
    </div>

    <a href="${apartmentUrl}" class="cta">View Listings →</a>

    <div class="footer">
      <p>This is an automated notification from your apartment monitor.</p>
    </div>
  </div>
</body>
</html>
    `.trim(),
  };

  console.log(`Sending email notification to ${config.to}...`);

  try {
    await transporter.sendMail(mailOptions);
    console.log('Email notification sent successfully!');
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}
