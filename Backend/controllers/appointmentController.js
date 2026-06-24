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
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen YYYY-MM-DD formatında bir date parametresi gönderin.',
    });
  }

  try {
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz tarih formatı.',
      });
    }

    // Query booked appointments for the target date
    const bookedAppointments = await prisma.appointments.findMany({
      where: {
        appointment_date: targetDate,
      },
      select: {
        appointment_time: true,
      },
    });

    // Format booked times to HH:MM
    const bookedSlots = bookedAppointments.map(app => formatTime(app.appointment_time));

    // Filter standard daily slots to find available ones
    const availableSlots = DAILY_SLOTS.filter(slot => !bookedSlots.includes(slot));

    return res.status(200).json({
      success: true,
      date,
      availableSlots,
    });
  } catch (error) {
    console.error('Get Available Slots Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Müsait saatler listelenirken sunucu hatası oluştu.',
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

    // Verify hourly slot is not already booked (Unique calendar constraint)
    const existing = await prisma.appointments.findFirst({
      where: {
        appointment_date: targetDate,
        appointment_time: targetTime,
      },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Seçtiğiniz tarih ve saat dilimi maalesef doludur. Lütfen başka bir slot seçin.',
      });
    }

    // Calculate total pricing
    let totalAmount = parseFloat(category.base_price);
    if (questionsList.length > 0 && category.extra_question_price) {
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
