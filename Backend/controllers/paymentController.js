const prisma = require('../Database/db');
const stripeLib = require('stripe');
const Iyzipay = require('iyzipay');

// Helper to check if keys are placeholders
const isPlaceholder = (key) => !key || key.includes('placeholder') || key.trim() === '';

/**
 * Initialize Payment Session (Stripe Checkout or iyzico Checkout Form)
 * POST /api/payments/initialize
 */
const initializePayment = async (req, res) => {
  const { appointment_id, gateway } = req.body;

  if (!appointment_id || !gateway) {
    return res.status(400).json({
      success: false,
      message: 'Lütfen appointment_id ve gateway ("stripe" veya "iyzico") belirtin.',
    });
  }

  try {
    // 1. Fetch appointment details with user
    const appointment = await prisma.appointments.findUnique({
      where: { id: parseInt(appointment_id, 10) },
      include: { users: true },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Randevu bulunamadı.',
      });
    }

    // 2. Fetch pending payment details
    const payment = await prisma.payments.findFirst({
      where: {
        appointment_id: appointment.id,
        status: 'pending',
      },
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Bu randevuya ait beklemede olan bir ödeme kaydı bulunamadı.',
      });
    }

    const amountStr = parseFloat(payment.amount).toFixed(2);
    const amountVal = parseFloat(payment.amount);

    // ==========================================
    // STRIPE GATEWAY
    // ==========================================
    if (gateway === 'stripe') {
      const secretKey = process.env.STRIPE_SECRET_KEY;

      // Fallback if Stripe key is placeholder
      if (isPlaceholder(secretKey)) {
        console.log(`[STRIPE SIMULATION] Initializing Stripe Checkout for Tx: ${payment.transaction_id}`);
        const mockUrl = `${process.env.BACKEND_URL}/api/payments/simulate-success?tx=${payment.transaction_id}&gateway=stripe`;
        return res.status(200).json({
          success: true,
          gateway: 'stripe',
          mode: 'simulation',
          payment_url: mockUrl,
        });
      }

      const stripe = stripeLib(secretKey);
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'try',
            product_data: {
              name: `ApolloTarotti Randevusu #${appointment.id}`,
              description: 'Online Tarot Danışmanlığı Hizmeti',
            },
            unit_amount: Math.round(amountVal * 100), // Convert to cents
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-success?tx=${payment.transaction_id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-cancel?tx=${payment.transaction_id}`,
        client_reference_id: payment.transaction_id,
      });

      return res.status(200).json({
        success: true,
        gateway: 'stripe',
        mode: 'live',
        payment_url: session.url,
      });
    }

    // ==========================================
    // IYZICO GATEWAY
    // ==========================================
    if (gateway === 'iyzico') {
      const apiKey = process.env.IYZICO_API_KEY;
      const secretKey = process.env.IYZICO_SECRET_KEY;

      // Fallback if iyzico keys are placeholders
      if (isPlaceholder(apiKey) || isPlaceholder(secretKey)) {
        console.log(`[IYZICO SIMULATION] Initializing iyzico Form for Tx: ${payment.transaction_id}`);
        const mockUrl = `${process.env.BACKEND_URL}/api/payments/simulate-success?tx=${payment.transaction_id}&gateway=iyzico`;
        return res.status(200).json({
          success: true,
          gateway: 'iyzico',
          mode: 'simulation',
          payment_url: mockUrl,
        });
      }

      const iyzipay = new Iyzipay({
        apiKey: apiKey,
        secretKey: secretKey,
        uri: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com',
      });

      const buyerName = appointment.users.fullname.split(' ')[0] || 'Guest';
      const buyerSurname = appointment.users.fullname.split(' ').slice(1).join(' ') || 'User';

      const requestPayload = {
        locale: Iyzipay.LOCALE.TR,
        conversationId: payment.transaction_id,
        price: amountStr,
        paidPrice: amountStr,
        currency: Iyzipay.CURRENCY.TRY,
        basketId: `BASKET_${payment.id}`,
        paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
        callbackUrl: `${process.env.BACKEND_URL}/api/payments/iyzico-callback`,
        buyer: {
          id: String(appointment.users.id),
          name: buyerName,
          surname: buyerSurname,
          gsmNumber: '+905555555555',
          email: appointment.users.email,
          identityNumber: '11111111111',
          registrationAddress: 'Istanbul',
          city: 'Istanbul',
          country: 'Turkey',
          zipCode: '34000',
        },
        shippingAddress: {
          contactName: appointment.users.fullname,
          city: 'Istanbul',
          country: 'Turkey',
          address: 'Istanbul',
          zipCode: '34000',
        },
        billingAddress: {
          contactName: appointment.users.fullname,
          city: 'Istanbul',
          country: 'Turkey',
          address: 'Istanbul',
          zipCode: '34000',
        },
        basketItems: [{
          id: `CAT_${appointment.category_id}`,
          name: `Tarot Randevusu #${appointment.id}`,
          category1: 'Tarot',
          itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
          price: amountStr,
        }],
      };

      return new Promise((resolve) => {
        iyzipay.checkoutFormInitialize.create(requestPayload, (err, result) => {
          if (err || result.status !== 'success') {
            console.error('iyzico Form Initialize Error:', err || result.errorMessage);
            resolve(res.status(500).json({
              success: false,
              message: 'iyzico ödeme formu başlatılamadı.',
              error: result ? result.errorMessage : err.message,
            }));
          } else {
            resolve(res.status(200).json({
              success: true,
              gateway: 'iyzico',
              mode: 'live',
              payment_url: result.paymentPageUrl, // iyzico iframe or redirect url
              token: result.token,
            }));
          }
        });
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Geçersiz ödeme geçidi. Yalnızca "stripe" veya "iyzico" desteklenmektedir.',
    });
  } catch (error) {
    console.error('Initialize Payment Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ödeme başlatılırken sunucu hatası oluştu.',
    });
  }
};

/**
 * iyzico 3D secure callback URL handler (public endpoint called by iyzico POST redirection)
 * POST /api/payments/iyzico-callback
 */
const handleIyzicoCallback = async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-cancel?error=TokenMissing`);
  }

  try {
    const apiKey = process.env.IYZICO_API_KEY;
    const secretKey = process.env.IYZICO_SECRET_KEY;

    if (isPlaceholder(apiKey) || isPlaceholder(secretKey)) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-cancel?error=SimulationMockCallbackDirectPostNotAllowed`);
    }

    const iyzipay = new Iyzipay({
      apiKey: apiKey,
      secretKey: secretKey,
      uri: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com',
    });

    return new Promise((resolve) => {
      iyzipay.checkoutForm.retrieve({
        locale: Iyzipay.LOCALE.TR,
        token: token,
      }, async (err, result) => {
        const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        if (err || result.status !== 'success' || result.paymentStatus !== 'SUCCESS') {
          console.error('iyzico Retrieve Check Failed:', err || result.errorMessage);
          const conversationId = result ? result.conversationId : '';
          resolve(res.redirect(`${frontendBaseUrl}/payment-cancel?tx=${conversationId}&error=${result ? result.errorMessage : 'PaymentFailed'}`));
        } else {
          // Success Callback
          let payment = null;
          let txId = result.conversationId || '';

          try {
            // Find payment by basketId first, then by transaction_id
            if (result.basketId && result.basketId.startsWith('BASKET_')) {
              const paymentId = parseInt(result.basketId.replace('BASKET_', ''), 10);
              if (!isNaN(paymentId)) {
                payment = await prisma.payments.findUnique({
                  where: { id: paymentId },
                });
              }
            }

            if (!payment && txId) {
              payment = await prisma.payments.findUnique({
                where: { transaction_id: txId },
              });
            }

            if (!payment) {
              throw new Error('Payment record not found in database.');
            }

            // Ensure txId is set for redirects
            txId = payment.transaction_id || txId;

            if (payment.status !== 'success') {
              // Update payment to success & appointment to confirmed
              await prisma.$transaction([
                prisma.payments.update({
                  where: { id: payment.id },
                  data: { status: 'success' },
                }),
                prisma.appointments.update({
                  where: { id: payment.appointment_id },
                  data: { status: 'confirmed' },
                }),
              ]);
              console.log(`[IYZICO SUCCESS] Payment & Appointment approved for Tx: ${txId}`);
            }

            resolve(res.redirect(`${frontendBaseUrl}/payment-success?tx=${txId}`));
          } catch (dbError) {
            console.error('DB Update Error in iyzico Callback:', dbError);
            resolve(res.redirect(`${frontendBaseUrl}/payment-cancel?tx=${txId}&error=DatabaseUpdateFailed`));
          }
        }
      });
    });
  } catch (error) {
    console.error('iyzico Callback Error:', error);
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-cancel?error=CallbackServerError`);
  }
};

/**
 * Stripe Webhook Handler (called asynchronously by Stripe server events)
 * POST /api/payments/stripe-webhook
 */
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (isPlaceholder(webhookSecret)) {
    return res.status(400).json({ error: 'Webhook secret is not configured.' });
  }

  let event;

  try {
    const stripe = stripeLib(process.env.STRIPE_SECRET_KEY);
    // Note: req.body here MUST be the raw unparsed Buffer to verify Stripe signatures
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Stripe Webhook Signature Verification Failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const txId = session.client_reference_id; // Retrieve our transaction id

    if (txId) {
      try {
        const payment = await prisma.payments.findUnique({
          where: { transaction_id: txId },
        });

        if (payment && payment.status !== 'success') {
          await prisma.$transaction([
            prisma.payments.update({
              where: { id: payment.id },
              data: { status: 'success' },
            }),
            prisma.appointments.update({
              where: { id: payment.appointment_id },
              data: { status: 'confirmed' },
            }),
          ]);
          console.log(`[STRIPE WEBHOOK SUCCESS] Payment & Appointment approved for Tx: ${txId}`);
        }
      } catch (dbError) {
        console.error('DB Update Error in Stripe Webhook:', dbError);
        return res.status(500).json({ error: 'Database update failed.' });
      }
    }
  }

  return res.status(200).json({ received: true });
};

/**
 * Sandbox Simulation Endpoint for Developer Testing
 * Automatically updates payment & appointment statuses without keys
 * GET /api/payments/simulate-success
 */
const simulateSuccess = async (req, res) => {
  const { tx, gateway } = req.query;

  if (!tx) {
    return res.status(400).send('Transaction ID (tx) parameter required.');
  }

  try {
    const payment = await prisma.payments.findUnique({
      where: { transaction_id: tx },
    });

    if (!payment) {
      return res.status(404).send('Simüle edilmek istenen ödeme kaydı bulunamadı.');
    }

    if (payment.status !== 'success') {
      await prisma.$transaction([
        prisma.payments.update({
          where: { id: payment.id },
          data: { status: 'success' },
        }),
        prisma.appointments.update({
          where: { id: payment.appointment_id },
          data: { status: 'confirmed' },
        }),
      ]);
      console.log(`[PAYMENT SIMULATION APPROVED] Tx: ${tx} via ${gateway || 'simulated'}`);
    }

    const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return res.redirect(`${frontendBaseUrl}/payment-success?tx=${tx}&simulated=true`);
  } catch (error) {
    console.error('Simulation Endpoint Error:', error);
    return res.status(500).send('Simulation server error.');
  }
};

module.exports = {
  initializePayment,
  handleIyzicoCallback,
  handleStripeWebhook,
  simulateSuccess,
};
