// Load environment variables from the .env file so Gmail credentials stay out of source control.
require('dotenv').config();

const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const DEFAULT_PORT = process.env.PORT || 3000;
let port = Number(DEFAULT_PORT);

// Parse JSON and form data so the contact form can send requests easily.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function isPlaceholderValue(value) {
  return typeof value === 'string' && /your[_-]?email|your[_-]?gmail|app_password|example\.com/i.test(value.trim());
}

// Simple input validation helper for the contact form.
function validateContactData(data) {
  const { name, email, subject, message } = data || {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const trimmedSubject = typeof subject === 'string' ? subject.trim() : '';
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
    return 'Please fill in all fields.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    return 'Please provide a valid email address.';
  }

  return null;
}

// Create the nodemailer transport using Gmail credentials from the .env file.
function createTransporter() {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.trim();

  if (!emailUser || !emailPass || isPlaceholderValue(emailUser) || isPlaceholderValue(emailPass)) {
    throw new Error('Email service is not configured. Replace the placeholder Gmail credentials in the .env file with real values.');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

// Send the contact message to the portfolio owner and also send a confirmation email to the sender.
async function sendContactEmails({ name, email, subject, message }) {
  const transporter = createTransporter();
  const ownerEmail = process.env.EMAIL_USER;

  const ownerMail = {
    from: ownerEmail,
    to: ownerEmail,
    replyTo: email,
    subject: `New contact message: ${subject}`,
    html: `
      <h3>New Portfolio Contact</h3>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong><br>${message}</p>
    `,
  };

  const confirmationMail = {
    from: ownerEmail,
    to: email,
    subject: 'Thank you for contacting me',
    html: `
      <h3>Thank you for reaching out</h3>
      <p>Thank you for contacting me. I have received your message and will reply as soon as possible.</p>
    `,
  };

  await transporter.sendMail(ownerMail);
  await transporter.sendMail(confirmationMail);
}

// Main contact endpoint for the frontend. This returns clear JSON feedback for success or failure.
app.post(['/contact', '/send-email'], async (req, res) => {
  try {
    const validationError = validateContactData(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    const { name, email, subject, message } = req.body;
    await sendContactEmails({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Email send failed:', error);
    const friendlyMessage = error.message || 'Failed to send message';
    return res.status(500).json({ success: false, message: friendlyMessage });
  }
});

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON payload.' });
  }
  next(err);
});

// Serve the portfolio homepage for any unknown route.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function startServer(currentPort) {
  app.listen(currentPort, () => {
    console.log(`Server running on http://localhost:${currentPort}`);
  }).on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.log(`Port ${currentPort} is busy. Trying ${currentPort + 1}...`);
      startServer(currentPort + 1);
    } else {
      console.error(error);
    }
  });
}

startServer(port);
