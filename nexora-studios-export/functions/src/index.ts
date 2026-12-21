import * as admin from 'firebase-admin';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import Stripe from 'stripe';

admin.initializeApp();
const db = admin.firestore();

const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '919629539033';

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

async function assertAdmin(uid?: string) {
  if (!uid) throw new HttpsError('unauthenticated', 'Authentication required.');
  const userSnap = await db.collection('users').doc(uid).get();
  if (!userSnap.exists || userSnap.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }
}

// 1. Submit Consultation (Logs to Firestore & returns WhatsApp handoff link)
export const submitConsultation = onCall(async (request) => {
  const data = request.data as Record<string, unknown>;
  const fullName = String(data.fullName || '').trim();
  const projectTitle = String(data.projectTitle || '').trim();
  const description = String(data.description || '').trim();

  if (!fullName || !projectTitle || description.length < 15) {
    throw new HttpsError('invalid-argument', 'Missing required consultation fields.');
  }

  const id = String(data.id || `con-${Date.now()}`);
  const trackingId = String(
    data.trackingId || `NX-CON-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  );
  const now = new Date().toISOString();

  const record = {
    ...data,
    id,
    trackingId,
    userId: request.auth?.uid || data.userId || null,
    status: 'pending',
    whatsappNumber: WHATSAPP_NUMBER,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection('consultations').doc(id).set(record);

  const summary = `NEXORA Consultation (${trackingId})\nName: ${fullName}\nProject: ${projectTitle}\nType: ${String(
    data.gameType || ''
  )}\nBudget: ${String(data.estimatedBudget || '')}\n\n${description}`;

  return {
    id,
    trackingId,
    whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`,
  };
});

// 2. Secure Consultation Tracking Lookup
export const trackConsultation = onCall(async (request) => {
  const trackingId = String(request.data?.trackingId || '').trim().toUpperCase();
  const contact = String(request.data?.email || '').trim().toLowerCase();
  if (!trackingId) {
    throw new HttpsError('invalid-argument', 'Tracking ID is required.');
  }
  const snap = await db
    .collection('consultations')
    .where('trackingId', '==', trackingId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const found = snap.docs[0].data();
  if (
    contact &&
    String(found.email || '').toLowerCase() !== contact &&
    String(found.phone || '').replace(/\D/g, '') !== contact.replace(/\D/g, '')
  ) {
    return null;
  }
  return found;
});

// 3. Admin Update Consultation Status + Notify Client
export const updateConsultationStatus = onCall(async (request) => {
  await assertAdmin(request.auth?.uid);
  const { id, status, adminNotes, scheduledSlot } = request.data as {
    id: string;
    status: string;
    adminNotes?: string;
    scheduledSlot?: string;
  };
  const ref = db.collection('consultations').doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Consultation not found.');
  const docData = snap.data()!;

  await ref.update({
    status,
    adminNotes: adminNotes ?? docData.adminNotes ?? '',
    scheduledSlot: scheduledSlot ?? docData.scheduledSlot ?? '',
    updatedAt: new Date().toISOString(),
  });

  if (docData.userId) {
    await db.collection('notifications').add({
      userId: docData.userId,
      title: `Consultation ${status.toUpperCase()}`,
      body: `Your consultation ${docData.trackingId} is now "${status}".`,
      type: 'consultation',
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  return { success: true };
});

// 4. Secure First-Admin Bootstrap
export const checkAdminExists = onCall(async () => {
  const admins = await db.collection('users').where('role', '==', 'admin').limit(1).get();
  return { hasAdmin: !admins.empty };
});

export const setupFirstAdmin = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Sign in first before claiming admin setup.');
  }
  const expectedSecret = process.env.ADMIN_SETUP_SECRET;
  if (!expectedSecret) {
    throw new HttpsError('failed-precondition', 'ADMIN_SETUP_SECRET is not configured on backend.');
  }
  const provided = String(request.data?.setupSecret || '');
  if (provided !== expectedSecret) {
    throw new HttpsError('permission-denied', 'Invalid setup secret.');
  }
  const admins = await db.collection('users').where('role', '==', 'admin').limit(1).get();
  if (!admins.empty) {
    throw new HttpsError('already-exists', 'An administrator already exists.');
  }

  await admin.auth().setCustomUserClaims(request.auth.uid, { role: 'admin' });
  await db.collection('users').doc(request.auth.uid).set({ role: 'admin' }, { merge: true });
  return { success: true };
});

// 5. Project Status Update + In-App Client Notification
export const updateProjectStatusAndNotify = onCall(async (request) => {
  await assertAdmin(request.auth?.uid);
  const { projectId, stage, progressPercent } = request.data as {
    projectId: string;
    stage: string;
    progressPercent: number;
  };
  const ref = db.collection('projects').doc(projectId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Project not found.');
  const proj = snap.data()!;

  await ref.update({
    stage,
    progressPercent,
    updatedAt: new Date().toISOString(),
  });

  await db.collection('notifications').add({
    userId: proj.clientId,
    title: `Project Stage Updated: ${stage}`,
    body: `${proj.title} (${proj.projectCode}) is now ${progressPercent}% complete.`,
    type: 'project',
    read: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true };
});

// 6. Stripe Checkout for Custom Game Project Invoice
export const createProjectPaymentCheckout = onCall(async (request) => {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Sign in required.');
  const stripe = getStripe();
  if (!stripe) throw new HttpsError('failed-precondition', 'Stripe secret key not configured.');

  const { invoiceId, successUrl, cancelUrl } = request.data as {
    invoiceId: string;
    successUrl: string;
    cancelUrl: string;
  };
  const invSnap = await db.collection('invoices').doc(invoiceId).get();
  if (!invSnap.exists) throw new HttpsError('not-found', 'Invoice not found.');
  const inv = invSnap.data()!;
  if (inv.clientId !== request.auth.uid) {
    throw new HttpsError('permission-denied', 'Cannot pay another client invoice.');
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: String(inv.currency || 'USD').toLowerCase(),
          product_data: { name: inv.description },
          unit_amount: Math.round(Number(inv.amount) * 100),
        },
        quantity: 1,
      },
    ],
    metadata: {
      billingType: 'project',
      userId: request.auth.uid,
      invoiceId,
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return { checkoutUrl: session.url };
});

// 7. Stripe Webhook Verification
export const stripeWebhook = onRequest(async (req, res) => {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    res.status(500).send('Stripe webhook not configured.');
    return;
  }

  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err) {
    res.status(400).send(`Webhook signature verification failed: ${(err as Error).message}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const meta = session.metadata || {};
    const now = new Date().toISOString();

    await db.collection('payments').add({
      transactionRef: session.id,
      billingType: meta.billingType || 'project',
      clientId: meta.userId,
      invoiceId: meta.invoiceId || null,
      currency: (session.currency || 'usd').toUpperCase(),
      amount: (session.amount_total || 0) / 100,
      provider: 'stripe',
      status: 'succeeded',
      createdAt: now,
    });

    if (meta.billingType === 'project' && meta.invoiceId) {
      await db.collection('invoices').doc(meta.invoiceId).set(
        { status: 'paid', paidAt: now },
        { merge: true }
      );
    }
  }

  res.json({ received: true });
});
