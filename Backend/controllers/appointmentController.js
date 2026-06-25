const prisma = require('../Database/db');

// List of standard hourly slots for booking (09:00 to 22:00)
const DAILY_SLOTS = [
  "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", 
  "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", 
  "21:00", "22:00"
];

/**
 * Helper to parse Prisma's time representation (represented as JS Date) to HH:MM format.
 * Accounts for various engine parsing outputs.
 */
const formatTime = (timeVal) => {
  if (timeVal instanceof Date) {
    try {
      // Split ISO string to extract time (HH:MM)
      return timeVal.toISOString().split('T')[1].substring(0, 5);
    } catch (e) {
      // Fallback to local time formatting if not in ISO format
      const hh = String(timeVal.getHours()).padStart(2, '0');
      const mm = String(timeVal.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    }
  }
  if (typeof timeVal === 'string') {
    return timeVal.substring(0, 5);
  }
  return '';
};

/**
 * Fetch available hourly slots for a specific date.
 * GET /api/appointments/available-slots
 */
const getAvailableSlots = async (req, res) => {
  const { date, category_id } = req.query;

  if (!date || !category_id) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen YYYY-MM-DD formatında date ve category_id parametrelerini gönderin.',
    });
  }

  try {
    const targetDate = new Date(date);
    const catId = parseInt(category_id, 10);
    if (isNaN(targetDate.getTime()) || isNaN(catId)) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz tarih veya kategori ID formatı.',
      });
    }

    // Daily Limits Definition
    const CATEGORY_DAILY_LIMITS = {
      21: 3, // İlişki Açılımı
      22: 5, // Aklımdaki Kişi Konuşturma
      23: 4, // Evrenden Mesaj (Aşk)
      24: 4, // Evrenden Mesaj (Kariyer)
      25: 4, // Evrenden Mesaj (Genel)
      26: 1  // Detaylı Soru Bakımı
    };

    const limit = CATEGORY_DAILY_LIMITS[catId] || 999;

    // Count existing active/confirmed bookings on this date for this category
    const activeBookingsCount = await prisma.appointments.count({
      where: {
        category_id: catId,
        appointment_date: targetDate,
        status: { in: ['confirmed', 'completed', 'pending'] }
      }
    });

    const isAvailable = activeBookingsCount < limit;
    const availableSlots = isAvailable ? ["00:00"] : [];

    return res.status(200).json({
      success: true,
      date,
      category_id: catId,
      isAvailable,
      availableSlots,
      limit,
      activeBookingsCount
    });
  } catch (error) {
    console.error('Get Available Slots Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Tarih doluluk durumu kontrol edilirken sunucu hatası oluştu.',
    });
  }
};

/**
 * Create a new tarot appointment (status: pending) and initialize payment.
 * POST /api/appointments
 */
const createAppointment = async (req, res) => {
  const {
    category_id,
    appointment_date,
    appointment_time,
    partner_name,
    partner_birthday,
    extra_questions,
  } = req.body;

  // Basic validation
  if (!category_id || !appointment_date || !appointment_time) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen category_id, appointment_date ve appointment_time alanlarını doldurun.',
    });
  }

  try {
    const targetDate = new Date(appointment_date);
    const targetTime = new Date(`1970-01-01T${appointment_time}:00Z`);

    if (isNaN(targetDate.getTime()) || isNaN(targetTime.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Tarih veya saat formatı geçersiz.',
      });
    }

    // Fetch the reading category rules & prices
    const category = await prisma.categories.findUnique({
      where: { id: parseInt(category_id, 10) },
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Belirtilen fal kategorisi bulunamadı.',
      });
    }

    // Validate Category Partner requirements
    if (category.requires_partner_info && (!partner_name || !partner_birthday)) {
      return res.status(400).json({
        success: false,
        message: `Bu fal türü (${category.name}) için partnerinizin adı ve doğum tarihi zorunludur.`,
      });
    }

    // Validate Extra Questions limit
    const questionsList = Array.isArray(extra_questions) ? extra_questions : [];
    const maxQuestions = category.max_extra_questions || 0;
    if (questionsList.length > maxQuestions) {
      return res.status(400).json({
        success: false,
        message: `Bu kategori için en fazla ${maxQuestions} adet ekstra soru sorabilirsiniz.`,
      });
    }

    // Verify daily category limits
    const CATEGORY_DAILY_LIMITS = {
      21: 3, // İlişki Açılımı
      22: 5, // Aklımdaki Kişi Konuşturma
      23: 4, // Evrenden Mesaj (Aşk)
      24: 4, // Evrenden Mesaj (Kariyer)
      25: 4, // Evrenden Mesaj (Genel)
      26: 1  // Detaylı Soru Bakımı
    };

    const limit = CATEGORY_DAILY_LIMITS[category.id] || 999;
    
    // Count existing active/confirmed bookings on this date for this category
    const activeBookingsCount = await prisma.appointments.count({
      where: {
        category_id: category.id,
        appointment_date: targetDate,
        status: { in: ['confirmed', 'completed', 'pending'] }
      }
    });

    if (activeBookingsCount >= limit) {
      return res.status(400).json({
        success: false,
        message: `Seçtiğiniz tarihte bu kategori (${category.name}) için günlük randevu limitine (${limit} kişi) ulaşılmıştır. Lütfen başka bir gün seçin.`
      });
    }

    // Calculate total pricing
    let totalAmount = parseFloat(category.base_price);
    if (category.tier_prices && typeof category.tier_prices === 'object' && questionsList.length > 0) {
      const tierKey = String(questionsList.length);
      if (category.tier_prices[tierKey] !== undefined) {
        totalAmount = parseFloat(category.tier_prices[tierKey]);
      } else if (category.extra_question_price) {
        totalAmount += parseFloat(category.extra_question_price) * questionsList.length;
      }
    } else if (questionsList.length > 0 && category.extra_question_price) {
      totalAmount += parseFloat(category.extra_question_price) * questionsList.length;
    }


    // Create the appointment in DB (Pending status)
    const appointment = await prisma.appointments.create({
      data: {
        user_id: req.user.id,
        category_id: category.id,
        appointment_date: targetDate,
        appointment_time: targetTime,
        status: 'pending',
        additional_info: {
          partner_name: partner_name || null,
          partner_birthday: partner_birthday || null,
          extra_questions: questionsList,
        },
      },
    });

    // Generate simulated payment checkout transaction
    const transactionId = `TX_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const payment = await prisma.payments.create({
      data: {
        appointment_id: appointment.id,
        user_id: req.user.id,
        amount: totalAmount,
        payment_gateway: 'iyzico',
        transaction_id: transactionId,
        status: 'pending',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Randevu başarıyla oluşturuldu, ödeme bekleniyor.',
      appointment,
      payment: {
        id: payment.id,
        amount: parseFloat(payment.amount),
        transaction_id: payment.transaction_id,
        status: payment.status,
      },
      payment_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/pay?tx=${payment.transaction_id}`,
    });
  } catch (error) {
    console.error('Create Appointment Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Randevu oluşturulurken sunucu hatası oluştu.',
    });
  }
};

/**
 * Get appointment history and tarot responses for the logged-in user.
 * GET /api/appointments/my-history
 */
const getMyHistory = async (req, res) => {
  try {
    // Retrieve user's appointments along with payment status
    const appointments = await prisma.appointments.findMany({
      where: {
        user_id: req.user.id,
      },
      include: {
        payments: {
          select: {
            amount: true,
            status: true,
            created_at: true,
          },
        },
      },
      orderBy: [
        { appointment_date: 'desc' },
        { appointment_time: 'desc' },
      ],
    });

    // Retrieve categories map to attach readable category names
    const categories = await prisma.categories.findMany({
      select: {
        id: true,
        name: true,
      },
    });

    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    // Format & map category names to response
    const enrichedAppointments = appointments.map(app => {
      // Map appointment_time back to HH:MM format
      const formattedTime = formatTime(app.appointment_time);
      return {
        id: app.id,
        category_id: app.category_id,
        appointment_date: app.appointment_date,
        appointment_time: formattedTime,
        status: app.status,
        reading_response: app.reading_response,
        additional_info: app.additional_info,
        category_name: categoryMap.get(app.category_id) || 'Bilinmeyen Fal Türü',
        payments: app.payments,
      };
    });

    return res.status(200).json({
      success: true,
      appointments: enrichedAppointments,
    });
  } catch (error) {
    console.error('Get My History Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Geçmiş randevularınız getirilirken bir hata oluştu.',
    });
  }
};

module.exports = {
  getAvailableSlots,
  createAppointment,
  getMyHistory,
};
