import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
let resend;

if (apiKey) {
  console.log("✅ Resend API key found. Email sending enabled.");
  resend = new Resend(apiKey);
} else {
  console.log("⚠️  RESEND_API_KEY is missing. Email sending will be mocked.");
}

export const sendMail = async ({ to, subject, html }) => {
  if (!resend) {
    console.log(`[MOCK EMAIL] To: ${to}, Subject: ${subject}`);
    return { id: "mock_id" };
  }

  try {
    const response = await resend.emails.send({
      from: "LMS-SHNOOR@lms.shnoor.com", 
      to,
      subject,
      html,
    });
    return response;
  } catch (error) {
    console.error("Resend Email Error:", error);
    throw error;
  }
};
