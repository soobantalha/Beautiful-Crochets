interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ sent: boolean; reason?: string }> {
  const enabled = process.env.EMAIL_ENABLED === "true";
  const apiKey = process.env.RESEND_API_KEY;

  if (!enabled || !apiKey) {
    return { sent: false, reason: "EMAIL_DISABLED" };
  }

  try {
    const from =
      process.env.RESEND_FROM_EMAIL ||
      "Beautiful Crochets <onboarding@resend.dev>";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("[Resend] Email delivery error:", errText);
      return { sent: false, reason: errText };
    }

    return { sent: true };
  } catch (error) {
    console.error("[Resend] Failed to send email:", error);
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
