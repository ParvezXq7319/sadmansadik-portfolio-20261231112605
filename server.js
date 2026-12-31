const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ===== Health Check =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Sadman Sadik portfolio API is live' });
});

// ===== Contact Form Endpoint =====
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'সব ফিল্ড পূরণ করুন।' });
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: 'সঠিক ইমেইল দিন।' });
  }

  try {
    // Configure email transport (SMTP) — uses env vars if provided
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined
    });

    // In demo mode (no SMTP creds), just log and return success
    if (!process.env.SMTP_USER) {
      console.log('--- Contact Form Submission (demo mode) ---');
      console.log('Name:', name);
      console.log('Email:', email);
      console.log('Message:', message);
      console.log('---');
      return res.json({
        success: true,
        message: 'ধন্যবাদ! আপনার মেসেজ পাওয়া গেছে।'
      });
    }

    await transporter.sendMail({
      from: `"${name}" <${email}>`,
      to: process.env.CONTACT_TO || 'sadmansadikofficial@gmail.com',
      subject: `New portfolio contact message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<h3>New message from ${name}</h3><p><strong>Email:</strong> ${email}</p><p>${message.replace(/\n/g, '<br>')}</p>`
    });

    res.json({ success: true, message: 'ধন্যবাদ! আপনার মেসেজ পাওয়া গেছে।' });
  } catch (err) {
    console.error('Contact form error:', err);
    res.status(500).json({ success: false, error: 'মেসেজ পাঠাতে সমস্যা হয়েছে।' });
  }
});

app.listen(PORT, () => {
  console.log(`Sadman Sadik portfolio server running on http://localhost:${PORT}`);
});
