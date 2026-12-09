import Contact from '../models/Contact.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,19}$/;

function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim();
}

export async function submitContact(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request body format.',
      });
    }

    const fullName = sanitizeText(req.body.fullName);
    const email = sanitizeText(req.body?.email).toLowerCase();
    const phone = sanitizeText(req.body?.phone);
    const subject = sanitizeText(req.body?.subject);
    const message = sanitizeText(req.body?.message);

    const errors = [];

    if (!fullName || fullName.length < 2 || fullName.length > 80) {
      errors.push({
        field: 'fullName',
        message: 'Full name must be between 2 and 80 characters.',
      });
    }

    if (!email || !EMAIL_REGEX.test(email) || email.length > 120) {
      errors.push({
        field: 'email',
        message: 'Please provide a valid email address.',
      });
    }

    if (phone && !PHONE_REGEX.test(phone)) {
      errors.push({
        field: 'phone',
        message: 'Please provide a valid phone number.',
      });
    }

    if (!subject || subject.length < 2 || subject.length > 120) {
      errors.push({
        field: 'subject',
        message: 'Subject must be between 2 and 120 characters.',
      });
    }

    if (!message || message.length < 10 || message.length > 2000) {
      errors.push({
        field: 'message',
        message: 'Message must be between 10 and 2000 characters.',
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your input.',
        errors,
      });
    }

    const contact = await Contact.create({
      fullName,
      email,
      phone,
      subject,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for contacting FitZone. Your message has been received.',
      data: {
        id: contact._id,
        fullName: contact.fullName,
        email: contact.email,
        phone: contact.phone,
        subject: contact.subject,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}
