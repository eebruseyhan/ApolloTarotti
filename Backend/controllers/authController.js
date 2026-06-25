const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const prisma = require('../Database/db');
const { sendResetEmail } = require('../utils/email');

/**
 * Generates a standard authenticated JWT token.
 * Valid for 30 days.
 * 
 * @param {number} id - User ID
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

/**
 * User Registration Controller
 * POST /api/auth/register
 */
const register = async (req, res) => {
  const { fullname, email, password } = req.body;

  // Basic validation
  if (!fullname || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen fullname, email ve password alanlarının tümünü doldurun.',
    });
  }

  // Password complexity validation: at least 8 characters, 1 uppercase letter, 1 number
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isLongEnough = password.length >= 8;

  if (!isLongEnough || !hasUppercase || !hasNumber) {
    return res.status(400).json({
      success: false,
      message: 'Şifreniz en az 8 karakter uzunluğunda olmalı, en az 1 büyük harf ve 1 rakam içermelidir.',
    });
  }

  try {
    const formattedEmail = email.toLowerCase().trim();

    // Check if email already exists
    const existingUser = await prisma.users.findUnique({
      where: { email: formattedEmail },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Bu e-posta adresi zaten kullanımda.',
      });
    }

    // Hash the password with bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user in PostgreSQL using Prisma
    const user = await prisma.users.create({
      data: {
        fullname: fullname.trim(),
        email: formattedEmail,
        password: hashedPassword,
        role: 'customer', // default role
      },
    });

    // Generate JWT token
    const token = generateToken(user.id);

    return res.status(201).json({
      success: true,
      message: 'Kayıt işlemi başarıyla tamamlandı.',
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Kayıt işlemi gerçekleştirilemedi.',
    });
  }
};

/**
 * User Login Controller
 * POST /api/auth/login
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen e-posta ve şifrenizi girin.',
    });
  }

  try {
    const formattedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await prisma.users.findUnique({
      where: { email: formattedEmail },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Geçersiz e-posta adresi veya şifre.',
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Geçersiz e-posta adresi veya şifre.',
      });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: 'Giriş başarılı.',
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Giriş yapılamadı.',
    });
  }
};

/**
 * Forgot Password Controller
 * POST /api/auth/forgot-password
 */
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen e-posta adresinizi girin.',
    });
  }

  try {
    const formattedEmail = email.toLowerCase().trim();

    // Find user
    const user = await prisma.users.findUnique({
      where: { email: formattedEmail },
    });

    // Security practice: do not confirm if email exists or not to prevent user enumeration.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'Eğer e-posta adresi sistemimizde kayıtlı ise, şifre sıfırlama bağlantısı gönderilecektir.',
      });
    }

    // Create a temporary stateless JWT signed with a secret combined with the user's password.
    // If the user's password changes, this token instantly becomes invalid.
    const secret = process.env.JWT_SECRET + user.password;
    const resetToken = jwt.sign({ id: user.id, email: user.email }, secret, {
      expiresIn: '15m', // Valid for 15 minutes
    });

    // Build the password reset URL
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}&id=${user.id}`;

    // Send the email (falls back to console output if SMTP config is missing/default)
    await sendResetEmail(user.email, resetUrl);

    return res.status(200).json({
      success: true,
      message: 'Şifre sıfırlama e-postası başarıyla gönderildi.',
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Şifre sıfırlama talebi gerçekleştirilemedi.',
    });
  }
};

/**
 * Reset Password Controller
 * POST /api/auth/reset-password
 */
const resetPassword = async (req, res) => {
  const { token, id, password } = req.body;

  if (!token || !id || !password) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen tüm alanları (token, id, password) doldurun.',
    });
  }

  // Password complexity validation: at least 8 characters, 1 uppercase letter, 1 number
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isLongEnough = password.length >= 8;

  if (!isLongEnough || !hasUppercase || !hasNumber) {
    return res.status(400).json({
      success: false,
      message: 'Şifreniz en az 8 karakter uzunluğunda olmalı, en az 1 büyük harf ve 1 rakam içermelidir.',
    });
  }

  try {
    // Find the user by ID
    const user = await prisma.users.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz şifre sıfırlama talebi.',
      });
    }

    // Verify token using the combined secret (JWT_SECRET + user's database password hash)
    const secret = process.env.JWT_SECRET + user.password;

    try {
      jwt.verify(token, secret);
    } catch (err) {
      console.error('Reset JWT Verification Failed:', err);
      return res.status(400).json({
        success: false,
        message: 'Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş.',
      });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update the password in database
    await prisma.users.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return res.status(200).json({
      success: true,
      message: 'Şifreniz başarıyla güncellendi. Artık yeni şifrenizle giriş yapabilirsiniz.',
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Şifre sıfırlanamadı.',
    });
  }
};

/**
 * Delete User Account Controller
 * DELETE /api/auth/delete-account
 */
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete user (Prisma cascade handles deleting related appointments and payments)
    await prisma.users.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      success: true,
      message: 'Hesabınız ve tüm ilişkili verileriniz başarıyla silindi.',
    });
  } catch (error) {
    console.error('Delete Account Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Hesap silinirken bir hata oluştu.',
    });
  }
};

/**
 * Change Password Controller
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen mevcut şifrenizi ve yeni şifrenizi girin.',
    });
  }

  // Password complexity validation: at least 8 characters, 1 uppercase letter, 1 number
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const isLongEnough = newPassword.length >= 8;

  if (!isLongEnough || !hasUppercase || !hasNumber) {
    return res.status(400).json({
      success: false,
      message: 'Şifreniz en az 8 karakter uzunluğunda olmalı, en az 1 büyük harf ve 1 rakam içermelidir.',
    });
  }

  try {
    const userId = req.user.id;

    // Fetch user with password
    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Kullanıcı bulunamadı.',
      });
    }

    // Verify current password matches database hash
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mevcut şifreniz yanlış.',
      });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password in DB
    await prisma.users.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return res.status(200).json({
      success: true,
      message: 'Şifreniz başarıyla değiştirildi.',
    });
  } catch (error) {
    console.error('Change Password Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Şifre değiştirilirken sunucu hatası oluştu.',
    });
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  deleteAccount,
  changePassword,
};
