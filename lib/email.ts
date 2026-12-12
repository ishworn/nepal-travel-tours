import crypto from 'crypto';
import net from 'net';
import tls from 'tls';

export interface EmailPayload {
  to: string;
  fromName?: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  success: boolean;
  provider?: 'resend' | 'smtp';
  message: string;
  error?: string;
}

/**
 * Dispatches an inquiry email via Resend API (if configured) or SMTP.
 * Never fakes success when delivery fails or credentials are missing.
 */
export async function sendInquiryEmail(payload: EmailPayload): Promise<EmailSendResult> {
  const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);
  const smtpUser = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_PASS || '').replace(/["'\s]/g, '');
  const smtpFrom = (process.env.SMTP_FROM || smtpUser).trim();
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const resendFrom = (process.env.RESEND_FROM_EMAIL || 'TrekWithAmrit Inquiries <onboarding@resend.dev>').trim();

  const errors: string[] = [];

  // 1. Try Resend API if configured
  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [payload.to],
          reply_to: payload.replyTo,
          subject: payload.subject,
          html: payload.html,
          text: payload.text,
        }),
      });

      if (res.ok) {
        return {
          success: true,
          provider: 'resend',
          message: `Inquiry email dispatched via Resend to ${payload.to}.`,
        };
      }

      const errBody = await res.text().catch(() => res.statusText);
      const resendErr = `Resend API HTTP ${res.status}: ${errBody}`;
      console.error('[Resend Error]', resendErr);
      errors.push(resendErr);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[Resend Network Error]', msg);
      errors.push(`Resend network error: ${msg}`);
    }
  }

  // 2. Try SMTP if credentials are configured
  if (smtpUser && smtpPass) {
    try {
      await sendViaSmtp({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 465,
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : smtpPort === 465,
        user: smtpUser,
        pass: smtpPass,
        from: smtpFrom || smtpUser,
        fromName: payload.fromName || 'TrekWithAmrit',
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });

      return {
        success: true,
        provider: 'smtp',
        message: `Inquiry email sent to ${payload.to} via SMTP.`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[SMTP Send Error]', msg);
      errors.push(`SMTP error: ${msg}`);
    }
  }

  // 3. No provider succeeded or none configured
  if (!resendApiKey && (!smtpUser || !smtpPass)) {
    const configMsg =
      'Email service is not configured. Missing SMTP_USER/SMTP_PASS or RESEND_API_KEY in environment variables.';
    console.error('[Mail System Misconfigured]', configMsg);
    return {
      success: false,
      message: 'Email delivery is currently unavailable on the server.',
      error: configMsg,
    };
  }

  return {
    success: false,
    message: 'Failed to deliver inquiry email.',
    error: errors.join(' | '),
  };
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function encodeMimeHeaderValue(value: string): string {
  const clean = stripHeaderBreaks(value);
  if (/^[\x20-\x7E]*$/.test(clean)) {
    return clean;
  }
  const b64 = Buffer.from(clean, 'utf8').toString('base64');
  return `=?UTF-8?B?${b64}?=`;
}

function encodeDisplayName(name: string): string {
  const clean = stripHeaderBreaks(name);
  // RFC 5322 specials or non-ASCII characters are safest as RFC 2047 UTF-8 Base64
  if (/^[A-Za-z0-9 !#$%&'*+\-/=?^_`{|}~]*$/.test(clean)) {
    return clean;
  }
  const b64 = Buffer.from(clean, 'utf8').toString('base64');
  return `=?UTF-8?B?${b64}?=`;
}

function wrapBase64(input: string): string {
  const b64 = Buffer.from(input, 'utf8').toString('base64');
  const chunks: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    chunks.push(b64.slice(i, i + 76));
  }
  return chunks.join('\r\n');
}

function buildMimeMessage(opts: {
  from: string;
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): string {
  const CRLF = '\r\n';
  const boundary = `----=_Part_${crypto.randomBytes(12).toString('hex')}`;
  const domain = opts.from.includes('@') ? opts.from.split('@')[1] : 'trekwithamrit.com';
  const messageId = `<${Date.now()}.${crypto.randomBytes(8).toString('hex')}@${stripHeaderBreaks(domain)}>`;

  const headers = [
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    `From: ${encodeDisplayName(opts.fromName)} <${stripHeaderBreaks(opts.from)}>`,
    `To: <${stripHeaderBreaks(opts.to)}>`,
    opts.replyTo ? `Reply-To: <${stripHeaderBreaks(opts.replyTo)}>` : '',
    `Subject: ${encodeMimeHeaderValue(opts.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ]
    .filter(Boolean)
    .join(CRLF);

  const plainPart = [
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(opts.text),
  ].join(CRLF);

  const htmlPart = [
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(opts.html),
    `--${boundary}--`,
  ].join(CRLF);

  return `${headers}${CRLF}${CRLF}${plainPart}${CRLF}${htmlPart}${CRLF}.${CRLF}`;
}

interface SmtpResponse {
  code: number;
  lines: string[];
}

class SmtpChannel {
  private socket: net.Socket | tls.TLSSocket;
  private partial = '';
  private lineQueue: string[] = [];
  private waiter: ((line: string) => void) | null = null;
  private errorWaiter: ((err: Error) => void) | null = null;
  private closedError: Error | null = null;
  private onDataBound = (chunk: Buffer) => this.handleData(chunk);
  private onErrorBound = (err: Error) => this.handleError(err);
  private onCloseBound = () => this.handleError(new Error('SMTP socket closed unexpectedly'));

  constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    this.attachListeners(socket);
  }

  private attachListeners(sock: net.Socket | tls.TLSSocket) {
    sock.on('data', this.onDataBound);
    sock.on('error', this.onErrorBound);
    sock.on('close', this.onCloseBound);
  }

  private detachListeners(sock: net.Socket | tls.TLSSocket) {
    sock.removeListener('data', this.onDataBound);
    sock.removeListener('error', this.onErrorBound);
    sock.removeListener('close', this.onCloseBound);
  }

  private handleData(chunk: Buffer) {
    this.partial += chunk.toString('utf8');
    const parts = this.partial.split(/\r?\n/);
    this.partial = parts.pop() ?? '';
    for (const line of parts) {
      if (this.waiter) {
        const resolve = this.waiter;
        this.waiter = null;
        this.errorWaiter = null;
        resolve(line);
      } else {
        this.lineQueue.push(line);
      }
    }
  }

  private handleError(err: Error) {
    this.closedError = err;
    if (this.errorWaiter) {
      const reject = this.errorWaiter;
      this.waiter = null;
      this.errorWaiter = null;
      reject(err);
    }
  }

  private nextLine(): Promise<string> {
    if (this.lineQueue.length > 0) {
      return Promise.resolve(this.lineQueue.shift() as string);
    }
    if (this.closedError) {
      return Promise.reject(this.closedError);
    }
    return new Promise((resolve, reject) => {
      this.waiter = resolve;
      this.errorWaiter = reject;
    });
  }

  async readResponse(expectedCode?: number): Promise<SmtpResponse> {
    const lines: string[] = [];
    while (true) {
      const line = await this.nextLine();
      lines.push(line);
      const match = /^(\d{3})([ -])(.*)$/.exec(line);
      if (match && match[2] === ' ') {
        const code = parseInt(match[1], 10);
        if (expectedCode !== undefined && code !== expectedCode) {
          throw new Error(`SMTP expected ${expectedCode} but received ${code}: ${lines.join(' | ')}`);
        }
        if (code >= 400) {
          throw new Error(`SMTP error ${code}: ${lines.join(' | ')}`);
        }
        return { code, lines };
      }
      if (/^\d{3}$/.test(line)) {
        const code = parseInt(line, 10);
        if (expectedCode !== undefined && code !== expectedCode) {
          throw new Error(`SMTP expected ${expectedCode} but received ${code}: ${lines.join(' | ')}`);
        }
        if (code >= 400) {
          throw new Error(`SMTP error ${code}: ${lines.join(' | ')}`);
        }
        return { code, lines };
      }
    }
  }

  write(data: string) {
    this.socket.write(data);
  }

  async upgradeToTls(host: string): Promise<void> {
    const plain = this.socket;
    this.detachListeners(plain);
    this.partial = '';
    this.lineQueue = [];

    const tlsSocket = await new Promise<tls.TLSSocket>((resolve, reject) => {
      const upgraded = tls.connect(
        {
          socket: plain,
          servername: host,
        },
        () => resolve(upgraded)
      );
      upgraded.once('error', reject);
    });

    this.socket = tlsSocket;
    this.attachListeners(tlsSocket);
  }

  abort(err: Error) {
    this.handleError(err);
    this.destroy();
  }

  destroy() {
    this.detachListeners(this.socket);
    this.socket.destroy();
  }
}

async function sendViaSmtp(opts: {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const CRLF = '\r\n';

  const socket = await new Promise<net.Socket | tls.TLSSocket>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`SMTP connection to ${opts.host}:${opts.port} timed out`));
    }, 15000);

    const sock = opts.secure
      ? tls.connect({ host: opts.host, port: opts.port, servername: opts.host }, () => {
          clearTimeout(timer);
          resolve(sock);
        })
      : net.connect({ host: opts.host, port: opts.port }, () => {
          clearTimeout(timer);
          resolve(sock);
        });

    sock.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  const channel = new SmtpChannel(socket);
  const opTimeout = setTimeout(() => {
    channel.abort(new Error(`SMTP operation timed out after 20000ms (${opts.host}:${opts.port})`));
  }, 20000);

  try {
    // 1. Server greeting
    await channel.readResponse(220);

    // 2. EHLO
    const ehloHost = opts.from.includes('@') ? opts.from.split('@')[1] : 'localhost';
    channel.write(`EHLO ${stripHeaderBreaks(ehloHost)}${CRLF}`);
    let ehlo = await channel.readResponse(250);

    // 3. Upgrade via STARTTLS if not already TLS
    if (!opts.secure) {
      const supportsStartTls = ehlo.lines.some((l) => /STARTTLS/i.test(l));
      if (supportsStartTls || opts.port === 587) {
        channel.write(`STARTTLS${CRLF}`);
        await channel.readResponse(220);
        await channel.upgradeToTls(opts.host);
        channel.write(`EHLO ${stripHeaderBreaks(ehloHost)}${CRLF}`);
        ehlo = await channel.readResponse(250);
      }
    }

    // 4. Authenticate (prefer AUTH LOGIN, fallback to AUTH PLAIN)
    const authLine = ehlo.lines.find((l) => /\bAUTH\b/i.test(l)) || '';
    const supportsLogin = /\bLOGIN\b/i.test(authLine) || !/\bPLAIN\b/i.test(authLine);

    if (supportsLogin) {
      channel.write(`AUTH LOGIN${CRLF}`);
      await channel.readResponse(334);
      channel.write(`${Buffer.from(opts.user, 'utf8').toString('base64')}${CRLF}`);
      await channel.readResponse(334);
      channel.write(`${Buffer.from(opts.pass, 'utf8').toString('base64')}${CRLF}`);
      await channel.readResponse(235);
    } else {
      const token = Buffer.from(`\0${opts.user}\0${opts.pass}`, 'utf8').toString('base64');
      channel.write(`AUTH PLAIN ${token}${CRLF}`);
      await channel.readResponse(235);
    }

    // 5. Envelope & Message Data
    channel.write(`MAIL FROM:<${stripHeaderBreaks(opts.from)}>${CRLF}`);
    await channel.readResponse(250);

    channel.write(`RCPT TO:<${stripHeaderBreaks(opts.to)}>${CRLF}`);
    await channel.readResponse(250);

    channel.write(`DATA${CRLF}`);
    await channel.readResponse(354);

    const rawMessage = buildMimeMessage({
      from: opts.from,
      fromName: opts.fromName,
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });

    channel.write(rawMessage);
    await channel.readResponse(250);

    channel.write(`QUIT${CRLF}`);
    await channel.readResponse(221).catch(() => {});
  } finally {
    clearTimeout(opTimeout);
    channel.destroy();
  }
}
