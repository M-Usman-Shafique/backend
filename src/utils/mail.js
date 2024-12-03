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
    from: process.env.EMAIL_COMPANY,
    to: email,
    subject: "Order Confirmation",
    text: `Thank you for your purchase! Your order will reach you soon.`,
    html: `
        <h2>Thank you for your purchase!</h2>
        <p>Your order will reach you soon.</p>
        <h4>Order Summary</h4>
        <p>Order ID: ${orderDetails._id}</p>
        <p>Ordered Items:</p>
        <ul>
          ${orderDetails.products
            .map(
              (item) => `
            <li>${item.title} - ${item.quantity} x $${item.price}</li>
          `
            )
            .join("")}
        </ul>
        <div>
        <p>Total Items: ${orderDetails.products.length}</p>
        <p>Total Cost (including tax.): $${orderDetails.totalPrice}</p>
        </div>
      `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully!");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
