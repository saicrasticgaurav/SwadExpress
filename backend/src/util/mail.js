import nodemailer from "nodemailer";

export const sendResetOtp = async (to, otp) => {
  const email = process.env.Email;
  const password = process.env.Pass;
  if (!email || !password) {
    throw new Error("Email and Pass must be configured to send reset OTPs");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: email,
      pass: password,
    },
  });

  await transporter.sendMail({
    from: email,
    to,
    subject: "Your SwadExpress password reset code",
    text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your SwadExpress password reset code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:6px">${otp}</p><p>This code expires in 10 minutes. If you did not request a password reset, you can ignore this email.</p>`,
  });
};
