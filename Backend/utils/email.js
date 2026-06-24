const nodemailer = require('nodemailer');

/**
 * Sends a password reset email to the specified user.
 * If SMTP configuration is not provided or contains default placeholder values,
 * it will simulate sending by outputting the link to the console.
 * 
 * @param {string} email - Recipient email address
 * @param {string} resetUrl - Password reset URL containing JWT token
 */
const sendResetEmail = async (email, resetUrl) => {
  const isDefaultConfig = 
    !process.env.EMAIL_HOST || 
    process.env.EMAIL_USER === 'your_email_user' || 
    process.env.EMAIL_PASS === 'your_email_password';

  if (isDefaultConfig) {
    console.log('\n==================================================');
    console.log(`[EMAIL SEND SIMULATION] Send to: ${email}`);
    console.log(`Password reset link: ${resetUrl}`);
    console.log('==================================================\n');
    return { simulated: true, url: resetUrl };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"ApolloTarotti Auth" <noreply@apollotarotti.com>`,
      to: email,
      subject: 'ApolloTarotti - Şifre Sıfırlama Talebi',
      html: `
        <div style="font-family: 'Outfit', 'Inter', sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1a202c;">
          <h2 style="color: #8E2DE2; text-align: center; font-size: 24px; margin-bottom: 20px;">ApolloTarotti</h2>
          <p style="font-size: 16px; line-height: 1.6; color: #4a5568;">Merhaba,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #4a5568;">Hesabınız için bir şifre sıfırlama talebinde bulundunuz. Aşağıdaki butona tıklayarak şifrenizi sıfırlayabilirsiniz. Bu bağlantı güvenlik amacıyla 15 dakika boyunca geçerlidir.</p>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${resetUrl}" style="background-color: #8E2DE2; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block; box-shadow: 0 4px 6px -1px rgba(142, 45, 226, 0.4);">Şifremi Sıfırla</a>
          </div>
          <p style="font-size: 14px; line-height: 1.6; color: #718096;">Eğer bu butona tıklayamazsanız, aşağıdaki bağlantıyı tarayıcınıza kopyalayabilirsiniz:</p>
          <p style="font-size: 14px; color: #8E2DE2; word-break: break-all;"><a href="${resetUrl}" style="color: #8E2DE2;">${resetUrl}</a></p>
          <p style="font-size: 14px; line-height: 1.6; color: #718096; margin-top: 25px;">Eğer şifre sıfırlama talebinde bulunmadıysanız, bu e-postayı güvenle yoksayabilirsiniz. Hesabınız güvende kalacaktır.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
          <p style="font-size: 12px; color: #a0aec0; text-align: center;">ApolloTarotti © 2026. Tüm hakları saklıdır.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email successfully sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email sending failed, falling back to console log:', error);
    console.log('\n==================================================');
    console.log(`[EMAIL SEND FALLBACK] Send to: ${email}`);
    console.log(`Password reset link: ${resetUrl}`);
    console.log('==================================================\n');
    return { simulated: true, error: error.message };
  }
};

module.exports = { sendResetEmail };
