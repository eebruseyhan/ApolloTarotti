const prisma = require('../Database/db');

/**
 * Fetch all registered users in the system (sensitive fields like password excluded).
 * GET /api/admin/users
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.users.findMany({
      select: {
        id: true,
        fullname: true,
        email: true,
        role: true,
      },
      orderBy: { id: 'asc' },
    });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Get All Users Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Kullanıcı listesi getirilirken bir hata oluştu.',
    });
  }
};

/**
 * Fetch all tarot appointments with associated user details.
 * GET /api/admin/appointments
 */
const getAllAppointments = async (req, res) => {
  const statusFilter = req.query.status !== undefined ? req.query.status : 'confirmed';

  try {
    const whereClause = {};
    if (statusFilter !== 'all') {
      whereClause.status = statusFilter;
    }

    const appointments = await prisma.appointments.findMany({
      where: whereClause,
      include: {
        users: {
          select: {
            id: true,
            fullname: true,
            email: true,
          },
        },
      },
      orderBy: [
        { appointment_date: 'asc' },
        { appointment_time: 'asc' },
      ],
    });

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error('Get All Appointments Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Randevu listesi getirilirken bir hata oluştu.',
    });
  }
};

/**
 * Update an appointment's status or reading response (tarot interpretation text).
 * PUT /api/admin/appointments/:id
 */
const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status, reading_response } = req.body;

  try {
    // Check if appointment exists
    const existing = await prisma.appointments.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Belirtilen randevu bulunamadı.',
      });
    }

    const updateData = {};
    if (status !== undefined) {
      updateData.status = status;
    }
    if (reading_response !== undefined) {
      updateData.reading_response = reading_response;
    }

    const updated = await prisma.appointments.update({
      where: { id: parseInt(id, 10) },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: 'Randevu başarıyla güncellendi.',
      appointment: updated,
    });
  } catch (error) {
    console.error('Update Appointment Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Randevu güncellenirken sunucu hatası oluştu.',
    });
  }
};

/**
 * Retrieve all payment transactions in the system.
 * GET /api/admin/payments
 */
const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payments.findMany({
      include: {
        users: {
          select: {
            id: true,
            fullname: true,
            email: true,
          },
        },
        appointments: {
          select: {
            id: true,
            appointment_date: true,
            status: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error('Get All Payments Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ödeme listesi getirilirken bir hata oluştu.',
    });
  }
};

/**
 * Fetch summary stats for admin dashboard.
 * GET /api/admin/stats
 */
const getStats = async (req, res) => {
  try {
    // 1. Total users
    const totalUsers = await prisma.users.count();

    // 2. Appointment count by status
    const totalAppointments = await prisma.appointments.count();
    const completedAppointments = await prisma.appointments.count({
      where: { status: 'completed' },
    });
    const pendingAppointments = await prisma.appointments.count({
      where: { status: 'pending' },
    });

    // 3. Total revenue calculation from successful payments
    const successfulPayments = await prisma.payments.findMany({
      where: { status: 'success' },
      select: { amount: true },
    });

    const totalRevenue = successfulPayments.reduce(
      (sum, payment) => sum + parseFloat(payment.amount),
      0
    );

    // 4. Five most recent appointments
    const latestAppointments = await prisma.appointments.findMany({
      take: 5,
      orderBy: { id: 'desc' },
      include: {
        users: {
          select: {
            fullname: true,
            email: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalAppointments,
        completedAppointments,
        pendingAppointments,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      },
      latestAppointments,
    });
  } catch (error) {
    console.error('Get Stats Error:', error);
    return res.status(500).json({
      success: false,
      message: 'İstatistikler hesaplanırken bir hata oluştu.',
    });
  }
};

/**
 * Create a new tarot category (Admin only)
 * POST /api/admin/categories
 */
const createCategory = async (req, res) => {
  const { name, base_price, extra_question_price, max_extra_questions, requires_partner_info, tier_prices } = req.body;

  if (!name || base_price === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Kategori adı (name) ve temel fiyat (base_price) zorunludur.',
    });
  }

  try {
    const category = await prisma.categories.create({
      data: {
        name,
        base_price: parseFloat(base_price),
        extra_question_price: extra_question_price !== undefined ? parseFloat(extra_question_price) : 0.00,
        max_extra_questions: max_extra_questions !== undefined ? parseInt(max_extra_questions, 10) : 0,
        requires_partner_info: requires_partner_info !== undefined ? !!requires_partner_info : false,
        tier_prices: tier_prices || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Kategori başarıyla oluşturuldu.',
      category,
    });
  } catch (error) {
    console.error('Create Category Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Kategori oluşturulurken sunucu hatası oluştu.',
    });
  }
};

/**
 * Update an existing tarot category (Admin only)
 * PUT /api/admin/categories/:id
 */
const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, base_price, extra_question_price, max_extra_questions, requires_partner_info, tier_prices } = req.body;

  try {
    const existing = await prisma.categories.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Kategori bulunamadı.',
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (base_price !== undefined) updateData.base_price = parseFloat(base_price);
    if (extra_question_price !== undefined) updateData.extra_question_price = parseFloat(extra_question_price);
    if (max_extra_questions !== undefined) updateData.max_extra_questions = parseInt(max_extra_questions, 10);
    if (requires_partner_info !== undefined) updateData.requires_partner_info = !!requires_partner_info;
    if (tier_prices !== undefined) updateData.tier_prices = tier_prices;

    const updated = await prisma.categories.update({
      where: { id: parseInt(id, 10) },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: 'Kategori başarıyla güncellendi.',
      category: updated,
    });
  } catch (error) {
    console.error('Update Category Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Kategori güncellenirken sunucu hatası oluştu.',
    });
  }
};

/**
 * Fetch a specific tarot appointment with all detailed customer and reading data.
 * GET /api/admin/appointments/:id
 */
const getAppointmentById = async (req, res) => {
  const { id } = req.params;

  try {
    const appointment = await prisma.appointments.findUnique({
      where: { id: parseInt(id, 10) },
      include: {
        users: {
          select: {
            id: true,
            fullname: true,
            email: true,
          },
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            payment_gateway: true,
            transaction_id: true,
            created_at: true,
          },
        },
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Randevu bulunamadı.',
      });
    }

    // Fetch category name
    let categoryName = 'Bilinmeyen Kategori';
    if (appointment.category_id) {
      const category = await prisma.categories.findUnique({
        where: { id: appointment.category_id },
        select: { name: true },
      });
      if (category) {
        categoryName = category.name;
      }
    }

    return res.status(200).json({
      success: true,
      appointment: {
        ...appointment,
        category_name: categoryName,
      },
    });
  } catch (error) {
    console.error('Get Appointment By ID Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Randevu detayları getirilirken bir hata oluştu.',
    });
  }
};

/**
 * Submit reading response text and mark the appointment status as completed.
 * PUT /api/admin/appointments/:id/reply
 */
const replyAppointment = async (req, res) => {
  const { id } = req.params;
  const { reading_response } = req.body;

  if (!reading_response || reading_response.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Lütfen fal yorumu (reading_response) alanını doldurun.',
    });
  }

  try {
    const appointment = await prisma.appointments.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Randevu bulunamadı.',
      });
    }

    // Update appointment
    const updated = await prisma.appointments.update({
      where: { id: appointment.id },
      data: {
        status: 'completed',
        reading_response: reading_response.trim(),
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Fal yorumu başarıyla kaydedildi ve randevu tamamlandı olarak işaretlendi.',
      appointment: updated,
    });
  } catch (error) {
    console.error('Reply Appointment Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Yorum kaydedilirken sunucu hatası oluştu.',
    });
  }
};

/**
 * Delete a category (Admin only)
 * DELETE /api/admin/categories/:id
 */
const deleteCategory = async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await prisma.categories.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Kategori bulunamadı.',
      });
    }

    // Set category_id to null for associated appointments to prevent FK issues
    await prisma.appointments.updateMany({
      where: { category_id: parseInt(id, 10) },
      data: { category_id: null },
    });

    await prisma.categories.delete({
      where: { id: parseInt(id, 10) },
    });

    return res.status(200).json({
      success: true,
      message: 'Kategori başarıyla silindi.',
    });
  } catch (error) {
    console.error('Delete Category Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Kategori silinirken sunucu hatası oluştu.',
    });
  }
};

module.exports = {
  getAllUsers,
  getAllAppointments,
  updateAppointmentStatus,
  getAllPayments,
  getStats,
  createCategory,
  updateCategory,
  deleteCategory,
  getAppointmentById,
  replyAppointment,
};
