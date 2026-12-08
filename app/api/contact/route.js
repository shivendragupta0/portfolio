import nodemailer from 'nodemailer';

// Nodemailer needs Node APIs (net, tls), not the Edge runtime.
export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill the "company" field.
  if (clean(data.company, 200)) return Response.json({ ok: true });

  // Strip line breaks from the name so it cannot inject mail headers via the subject.
  const name = clean(data.name, 100).replace(/[\r\n]+/g, ' ');
  const email = clean(data.email, 200);
  const message = clean(data.message, 3000);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return Response.json({ error: 'Please fill in your name, a valid email and a message.' }, { status: 400 });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error('Contact form: SMTP_HOST, SMTP_USER and SMTP_PASS must be set.');
    return Response.json({ error: 'Email is not configured yet.' }, { status: 500 });
  }

  const port = Number(SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  try {
    await transporter.sendMail({
      // Send from your own account (Gmail and most SMTP hosts reject other senders);
      // replying goes straight to the visitor.
      from: `"Portfolio Contact" <${SMTP_USER}>`,
      to: CONTACT_TO || SMTP_USER,
      replyTo: { name, address: email },
      subject: `Portfolio enquiry from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
    });
  } catch (err) {
    console.error('Contact form: sending failed.', err);
    return Response.json({ error: 'Could not send your message. Please email me directly.' }, { status: 502 });
  }

  return Response.json({ ok: true });
}
