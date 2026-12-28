import nodemailer from "nodemailer";
import Mailgen from "mailgen";
import ApiError from "./api-error.js";

const sendEmail = async ({ email, subject, mailgenContent }) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "challenge.com",
      link: "https://challenge.com",
    },
  });

  const mailHtml = mailGenerator.generate(mailgenContent);
  const mailText = mailGenerator.generatePlaintext(mailgenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });

  const sendMailOptions = {
    from: "challenge@gmail.com",
    to: email,
    subject: subject,
    text: mailText,
    html: mailHtml,
  };

  try {
    await transporter.sendMail(sendMailOptions);
  } catch (err) {
    throw new ApiError(500, "Something went wrong during sending mail time ");
  }
};

const forgetPasswordMailgenContent = (username, forgetPasswordLink) => {
  return {
    body: {
      name: username,
      intro:
        "you have received this mail beacuse a reset password request for your account was received",
      action: {
        instructions: "For reset your password click on following button",
        button: {
          color: "#F47066",
          text: "reset password",
          link: forgetPasswordLink,
        },
        outro: "need help, reply in this email",
      },
    },
  };
};

export { forgetPasswordMailgenContent, sendEmail };
