import { NextResponse } from 'next/server';
import { sendInquiryEmail } from '@/lib/email';
import { siteConfig } from '@/lib/site-config';

export const runtime = 'nodejs';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request format. Please try submitting the form again.' },
        { status: 400 }
      );
    }

    const rawName = body.fullName || body.name;
    const rawEmail = body.email;
    const phone = body.phone;
    const country = body.country;
    const packagePreference = body.packagePreference || body.tourInterestedIn || body.tour;
    const travellers = body.travellers || body.travelersCount || body.travelers;
    const travelDate = body.travelDate || body.preferredDate;
    const message = body.message;

    // 1. Required validation
    if (!rawName || typeof rawName !== 'string' || !rawName.trim()) {
      return NextResponse.json(
        { error: 'Full Name is required. Please provide your name.' },
        { status: 400 }
      );
    }

    if (!rawEmail || typeof rawEmail !== 'string' || !rawEmail.trim()) {
      return NextResponse.json(
        { error: 'Email Address is required. Please provide your email.' },
        { status: 400 }
      );
    }

    // 2. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rawEmail.trim())) {
      return NextResponse.json(
        { error: 'Please provide a valid email address (e.g., name@example.com).' },
        { status: 400 }
      );
    }

    const cleanName = rawName.trim();
    const cleanEmail = rawEmail.trim();
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanCountry = typeof country === 'string' && country.trim() ? country.trim() : 'Not specified';
    const cleanPackage =
      typeof packagePreference === 'string' && packagePreference.trim()
        ? packagePreference.trim()
        : 'General Nepal Trek / Tour Inquiry';
    const cleanTravellers = travellers ? String(travellers).trim() : '1';
    const cleanDate =
      typeof travelDate === 'string' && travelDate.trim() ? travelDate.trim() : 'Flexible';
    const cleanMessage =
      typeof message === 'string' && message.trim()
        ? message.trim()
        : 'No special requirements specified.';

    const recipientEmail = (process.env.INQUIRY_TO_EMAIL || siteConfig.contact.email).trim();
    const timestamp = new Date().toISOString();
    const inquiryId = 'TWA-' + Date.now().toString(36).toUpperCase();

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safePhone = escapeHtml(cleanPhone);
    const safePhoneDigits = cleanPhone.replace(/[^0-9]/g, '');
    const safeCountry = escapeHtml(cleanCountry);
    const safePackage = escapeHtml(cleanPackage);
    const safeTravellers = escapeHtml(cleanTravellers);
    const safeDate = escapeHtml(cleanDate);
    const safeMessageHtml = escapeHtml(cleanMessage).split(/\r?\n/).join('<br/>');

    // 3. Formatted HTML Email
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .header { background: #1b4332; color: #ffffff; padding: 24px 32px; text-align: left; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
          .header p { margin: 4px 0 0; font-size: 14px; opacity: 0.9; }
          .body { padding: 32px; }
          .badge { display: inline-block; background: #ea580c; color: white; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-bottom: 20px; }
          .table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          .table th { text-align: left; padding: 10px 12px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #475569; width: 35%; }
          .table td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a; }
          .message-box { background: #f8fafc; border-left: 4px solid #1b4332; padding: 16px; border-radius: 4px; font-style: italic; color: #334155; margin-top: 12px; }
          .footer { padding: 20px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>TrekWithAmrit – New Trip Inquiry</h1>
            <p>A traveler has requested information about exploring Nepal</p>
          </div>
          <div class="body">
            <div class="badge">Inquiry ID: ${inquiryId}</div>
            <table class="table">
              <tr><th>Full Name</th><td><strong>${safeName}</strong></td></tr>
              <tr><th>Email Address</th><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
              <tr><th>WhatsApp / Phone</th><td>${safePhone ? `<a href="https://wa.me/${safePhoneDigits}">${safePhone}</a>` : 'Not provided'}</td></tr>
              <tr><th>Country of Residence</th><td>${safeCountry}</td></tr>
              <tr><th>Selected Package</th><td><strong>${safePackage}</strong></td></tr>
              <tr><th>Number of Travellers</th><td>${safeTravellers}</td></tr>
              <tr><th>Preferred Travel Date</th><td>${safeDate}</td></tr>
            </table>

            <h3>Personal Message / Special Requirements:</h3>
            <div class="message-box">${safeMessageHtml}</div>
          </div>
          <div class="footer">
            TrekWithAmrit • Official Inquiry Delivery to ${escapeHtml(recipientEmail)} • Received: ${timestamp}
          </div>
        </div>
      </body>
      </html>
    `;

    const text = [
      `New TrekWithAmrit Inquiry (${inquiryId})`,
      '========================================',
      `Full Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      `WhatsApp/Phone: ${cleanPhone || 'Not provided'}`,
      `Country: ${cleanCountry}`,
      `Selected Package: ${cleanPackage}`,
      `Number of Travellers: ${cleanTravellers}`,
      `Preferred Travel Date: ${cleanDate}`,
      '',
      'Message / Requirements:',
      cleanMessage,
      '',
      `Timestamp: ${timestamp}`,
    ].join('\n');

    // 4. Send email to recipientEmail and verify delivery
    const emailResult = await sendInquiryEmail({
      to: recipientEmail,
      fromName: `${cleanName} via TrekWithAmrit`,
      replyTo: cleanEmail,
      subject: `[TrekWithAmrit Inquiry] ${cleanPackage} – from ${cleanName}`,
      html,
      text,
    });

    if (!emailResult.success) {
      console.error('[Inquiry Email Delivery Failed]', {
        inquiryId,
        recipient: recipientEmail,
        error: emailResult.error || emailResult.message,
      });
      return NextResponse.json(
        {
          error:
            'We could not deliver your email right now. Please try again shortly or reach out directly via WhatsApp.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      inquiryId,
      message: `Thank you ${cleanName}! Your inquiry for '${cleanPackage}' has been received. Amrit will review your details and contact you via email (${cleanEmail}) or WhatsApp within 24 hours.`,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'An unexpected error occurred.';
    console.error('[Inquiry API Error]', errMsg);
    return NextResponse.json(
      {
        error:
          'An unexpected error occurred while processing your inquiry. Please try again or reach out directly via WhatsApp.',
      },
      { status: 500 }
    );
  }
}
