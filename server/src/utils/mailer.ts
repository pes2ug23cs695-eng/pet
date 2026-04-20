import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  // No real SMTP keys needed; emails will be printed as JSON.
  jsonTransport: true
});

export async function sendEmailMock(to: string, subject: string, text: string) {
  await transporter.sendMail({
    from: 'no-reply@pets.local',
    to,
    subject,
    text
  });
}
