// src/utils/mail.js
import nodemailer from "nodemailer";

export const sendEmail = async (email, orderDetails) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Payment Successful - Order Confirmation",
    html: `
        <h2>Thank you for your purchase!</h2>
        <p>Your payment has been successfully processed. Here are your order details:</p>
        <p>Order ID: ${orderDetails._id}</p>
        <ul>
          ${orderDetails.products
            .map(
              (item) => `
            <li>${item.title} - ${item.quantity} x $${item.price}</li>
          `
            )
            .join("")}
        </ul>
        <p>Total: $${orderDetails.totalPrice}</p>
      `,
  };

  try {
    // Send email
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully!");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
