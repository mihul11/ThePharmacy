require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendEmail(to, subject, text, html) {
    try {
        const info = await transporter.sendMail({
            from: '"ThePharmacy Clinic" <bintookant@gmail.com>',
            to,
            subject,
            text,
            html,
        });

        console.log("Real Email sent automatically! MessageID: %s", info.messageId);
        return true;
    } catch (err) {
        console.error("Failed to send email to real Gmail:", err);
        return false;
    }
}

module.exports = {
    sendEmail
};
