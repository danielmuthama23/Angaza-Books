/**
 * notificationService.js
 * ------------------------------------------------------------------
 * Sends the shop owner an out-of-band alert when something needs
 * attention (an intrusion, critical low stock, etc). Wire this up to
 * a real provider in production:
 *   - Email: nodemailer + SMTP, SES, Postmark…
 *   - SMS:   Africa's Talking, Twilio…
 *   - Push:  Firebase Cloud Messaging / web push
 * For local dev, it just logs — the important integration point is
 * that every code path in the app calls this single function.
 * ------------------------------------------------------------------
 */
export async function notifyOwner({ subject, message }) {
  console.log(`\n[notify-owner] ${subject}\n  ${message}\n`);

  // Example real integration (left commented so this runs with zero config):
  //
  // import nodemailer from "nodemailer";
  // const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, ... });
  // await transport.sendMail({ to: process.env.OWNER_EMAIL, from: "alerts@angaza.shop", subject, text: message });
  //
  // import africastalking from "africastalking";
  // const sms = africastalking({ apiKey: process.env.AT_API_KEY, username: process.env.AT_USERNAME }).SMS;
  // await sms.send({ to: [process.env.OWNER_PHONE], message });

  return { delivered: true, channel: "log" };
}
