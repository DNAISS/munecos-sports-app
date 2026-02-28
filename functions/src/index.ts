import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";
import cors from "cors";

admin.initializeApp();

const stripe = new Stripe(functions.config().stripe.secret, {
  apiVersion: "2024-06-20",
});

const corsHandler = cors({origin: true});

// NOTA: Para que esto funcione, debes configurar tus claves de Stripe en el entorno de Cloud Functions:
// firebase functions:config:set stripe.secret="sk_test_..."
// firebase functions:config:set stripe.webhook_secret="whsec_..."
// Asegúrate de reemplazar "..." con tus claves reales.

/**
 * createStripeCheckoutSession
 *
 * Crea una sesión de pago en Stripe a partir de los artículos del carrito.
 *
 * @param {object} data - Contiene `items` del carrito y `success_url`, `cancel_url`.
 * @param {object} context - Información de autenticación del usuario que realiza la llamada.
 * @returns {Promise<{sessionId: string}>} - El ID de la sesión de Stripe creada.
 */
export const createStripeCheckoutSession = functions.https.onCall(
  async (data, context) => {
    // Asegúrate de que el usuario esté autenticado
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "The function must be called while authenticated."
      );
    }

    const {items, success_url, cancel_url} = data;
    const uid = context.auth.uid;
    const user = await admin.auth().getUser(uid);

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const item of items) {
      // Por seguridad, obtenemos el precio del producto desde Firestore, no desde el cliente.
      const productDoc = await admin
        .firestore()
        .collection("products")
        .doc(item.productId)
        .get();
      const product = productDoc.data();

      if (!product) {
        throw new functions.https.HttpsError(
          "not-found",
          `Product with ID ${item.productId} not found.`
        );
      }

      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: product.title.en,
            images: [product.images[0]],
          },
          unit_amount: Math.round(product.price * 100), // Stripe espera el precio en centavos
        },
        quantity: item.quantity,
      });
    }

    // Crea la sesión de pago de Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: success_url,
      cancel_url: cancel_url,
      customer_email: user.email,
      metadata: {
        userId: uid,
        // Puedes pasar IDs de items u otra info aquí
      },
    });

    return {sessionId: session.id};
  }
);


/**
 * stripeWebhookHandler
 *
 * Escucha los eventos de Stripe, específicamente cuando un pago se completa,
 * para actualizar el estado del pedido en Firestore.
 */
export const stripeWebhookHandler = functions.https.onRequest(
  async (req, res) => {
    corsHandler(req, res, async () => {
      const webhookSecret = functions.config().stripe.webhook_secret;
      if (!webhookSecret) {
        console.error("Stripe webhook secret not set.");
        res.status(400).send("Webhook secret not configured.");
        return;
      }

      const sig = req.headers["stripe-signature"];
      if (!sig) {
        res.status(400).send("No stripe-signature header.");
        return;
      }

      let event: Stripe.Event;

      try {
        event = stripe.webhooks.constructEvent(
          req.rawBody,
          sig,
          webhookSecret
        );
      } catch (err: any) {
        console.error("Webhook signature verification failed.", err.message);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
      }

      // Maneja el evento checkout.session.completed
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const {userId} = session.metadata || {};

        if (!userId) {
          console.error("User ID not found in Stripe session metadata.");
          res.status(400).send("User ID missing from metadata.");
          return;
        }
        
        // Aquí deberías buscar la orden en tu base de datos que coincida con la sesión
        // y actualizar su estado a "paid".
        // Por ejemplo:
        // const orderRef = admin.firestore().collection('orders').where('stripeSessionId', '==', session.id).limit(1);
        // const orderSnapshot = await orderRef.get();
        // if (!orderSnapshot.empty) {
        //   const orderId = orderSnapshot.docs[0].id;
        //   await admin.firestore().collection('orders').doc(orderId).update({ status: 'paid' });
        //   console.log(`Order ${orderId} updated to paid.`);
        // }
        
        console.log(`Payment successful for user ${userId} with session ${session.id}`);

      }

      res.status(200).json({received: true});
    });
  }
);
