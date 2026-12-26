import { NextRequest, NextResponse } from "next/server";
import { getResend } from "@/lib/resend";

// Backs the Newsletter.tsx signup form. Adds the email to a Resend
// Audience — the same list live-run-tracker's run-started broadcast sends
// to — rather than a separate database, so there's one subscriber list,
// not two to keep in sync.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim();

  if (!email || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!audienceId) {
    return NextResponse.json(
      { error: "Newsletter signups aren't configured yet." },
      { status: 503 },
    );
  }

  let resend;
  try {
    resend = getResend();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  const result = await resend.contacts.create({ email, audienceId });
  if (result.error) {
    return NextResponse.json({ error: result.error.message }, { status: 502 });
  }

  // Fire-and-forget: a confirmation the instant someone subscribes, rather
  // than their first email ever being the one broadcast that matters most
  // (the run-started alert). Two reasons this exists, not just politeness —
  // it gives nepalin10.com's sending domain real engagement history before
  // that broadcast goes out (a brand-new domain's cold first send is far
  // more likely to land in spam than one with a track record), and a bad
  // or mistyped address bounces now, while it's one person's problem, not
  // silently on the day it mattered. Never blocks the signup response: a
  // failure here shouldn't make the subscription itself appear to fail.
  const from = process.env.RESEND_FROM || "Nepal in 10 <updates@nepalin10.com>";
  resend.emails
    .send({
      from,
      to: email,
      subject: "You're on the list",
      html: `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0d0f0e" style="background:#0d0f0e;">
          <tr>
            <td align="center" style="padding:40px 20px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
                <tr>
                  <td align="center" style="font-family:Arial,Helvetica,sans-serif;padding:0 24px;">
                    <p style="margin:0 0 16px;font-size:11px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#ff0052;">Nepal in 10</p>
                    <h1 style="margin:0 0 16px;font-size:28px;line-height:1.15;color:#f2f3ef;">You're on the list.</h1>
                    <p style="margin:0;font-size:16px;line-height:1.6;color:#f2f3ef;">We'll email you the moment the run starts, with a link to follow it live.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `,
    })
    .catch((err) => {
      console.error("Welcome email failed to send:", err.message);
    });

  return NextResponse.json({ ok: true });
}
