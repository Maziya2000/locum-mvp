import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendNewBookingEmail(professionalEmail: string, professionalName: string, practiceName: string, date: string) {
  try {
    await resend.emails.send({
      from: 'Locum MVP <onboarding@resend.dev>', 
      to: professionalEmail,
      subject: 'New Booking Request!',
      html: `
        <h2>Hello ${professionalName},</h2>
        <p>You have a new locum request from <strong>${practiceName}</strong> for <strong>${date}</strong>.</p>
        <p>Please log in to your dashboard to accept or decline this request.</p>
        <a href="http://localhost:3000/login" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">View Dashboard</a>
      `
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
}

export async function sendBookingAcceptedEmail(providerEmail: string, practiceName: string, professionalName: string, date: string) {
  try {
    await resend.emails.send({
      from: 'Locum MVP <onboarding@resend.dev>',
      to: providerEmail,
      subject: 'Booking Confirmed!',
      html: `
        <h2>Hello ${practiceName},</h2>
        <p><strong>${professionalName}</strong> has accepted your booking request for <strong>${date}</strong>.</p>
        <p>You can view their contact details on your dashboard.</p>
        <a href="http://localhost:3000/login" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">View Dashboard</a>
      `
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
}