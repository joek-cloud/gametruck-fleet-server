const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
//  FIREBASE INIT
// ─────────────────────────────────────────────
const serviceAccount = {
  type: "service_account",
  project_id: "gametruck-fuel",
  private_key_id: "55cba1eeb2be34881bc0f3bdc98e0623fcb5aa78",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDVc+UaEPF+8IjQ\nQ2Fz7h9qlHIjle4TIbtt9n3CH9gMmc8JR4h4e0CFSYHTevsBDbux2pU9HTBuD+JJ\n6MgMh4ZdY6P/sdoFve4EvI/h4px2JLqfyCcXiQlUE7pfjREcjtL3I8yQfL/k84Vd\nu2OLSo5lAHMYNYZZRfog53xiF4TX9TWvWdTHlE5KRtKIf0l5HP6qvcIyWBxCfXib\nlUQmkwJJWpobVivlbjDhGNaK8+dcSvwel3bTxEYRkMx0RzeksmIKJ87WToFDA6+h\nHhD12OKpxNKBxSSCsGe2J50i+dDU9rRSR9wuqBd4NztyIAYWu9V2RYMwDHr0+InD\nxgJrxKXbAgMBAAECggEATw1CgoJW5gPQL41c2LIOWYsLsIk06En8X8/DqHLhsVz/\nU7j13mULMrHUDo4DytKaulYxIjaeuoxQar325MkGZqzhzm9ARxMdxQxOn0ItXwXg\nRg+7BpjeZxB9XCji9vggQp40AyjoarMTp/Cf/7THgrmFZqhgDsz/Q1Nn+e4q6U1+\nNU6w52+GuiLE6NLSik08XA6ptei7aMFDa7o652RKl0WtX//zdlCv6E4ovEZ5oTXU\nqvVaJ954mFmndHUDcmmPHQFg736kXzDwB2ywZh8LQyLYGRTHfLMnX8QWY/rGok/+\ngKRXQOUlHG8aVsJdRmW5Bp0NyHE874O8gDzBmkC2BQKBgQD4HL0LJcfBJ/JyRroa\ne1d897dXR9krV8NJsBqRsIQh3nZIVv4BEpwzR1m0hY3stpv4cJumgL6fu4QaB2fa\nwe3OZja+RS/hQ50ZaVw8d+MCC5uBFxsjKRvb3pWHPkVT756DR2jzIKcjmi4u0OXW\nJrYky7CNIr5pxkW8kE93CiPsxQKBgQDcPRRsii8q1MJXmhH5mBIwf1kcfuXOV8OS\n505kPvpQk9ARIt8gVNSiut6vUxqOVaKMdxRG8rEY6Jo2e3Gqh+m2svjCdw/D4wO5\nYlWhxZaOlXrUrIc+6j8IaDkBmCPbLCRpS5n6sVHoojFVAdVm1XK9bivMxQogrdhN\ncPZCPEKyHwKBgBC5zzyrJVYuHTf68JzMZ89y25c0rr0vQ2j6SDA+GAo4dvzVcHYe\nDQ2f57o1rqWggc8zuCp3T2JxP6yJh0TGAgQB+/rDq0CiUDrgUWl6I4GFysvfBONP\n6CLgVHAzkHTiGGt9KuQI9Xt+71IUnwnavjioypQZHYD/7r+Rcunxcw6JAoGBAMBH\nb0pnxlBNmjKjJ6hSlSbUN/eB7p6czvm1iiJJPX8V3aToXgc7KL2+CmblVh0INLcP\ny5s5jVZi1ShV0+H/cRN542bcTd5Gl1zFtl9bQ1vOs4Nz8UwDdO6hF4wFyOA0BMIN\nKCzPnOROnmVKCYcTOW6a/hBzwqjPPjY2NjmTpOMfAoGAXOT6q0GBaN/QAKj8C8GH\nb7ydLI08H8Eaft+Es8cEls8mSYV68X3eoSdcyrC2jk3aHu3JDvSR0karbbfV6wWp\njwwk7vdum/S5EbZ3OiGWH9ZstvCDompDvOaDC30xYDXoh7BexIV8nVlMN2Xq22Oz\n3u7boGcKqa79s3Y+neSt93U=\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@gametruck-fuel.iam.gserviceaccount.com",
  client_id: "101425318663331233698",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40gametruck-fuel.iam.gserviceaccount.com",
  universe_domain: "googleapis.com"
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://gametruck-fuel-default-rtdb.firebaseio.com'
});

const db = admin.firestore();
const messaging = admin.messaging();

// ─────────────────────────────────────────────
//  GEOFENCES
// ─────────────────────────────────────────────
const FENCES = {
  office: { id: 'office', name: 'GameTruck Office', lat: 37.5521,  lng: -77.4837,  radius: 500 },
  depot:  { id: 'depot',  name: 'Depot',            lat: 37.64559, lng: -77.46363, radius: 300 }
};

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─────────────────────────────────────────────
//  SEND FCM NOTIFICATION
// ─────────────────────────────────────────────
async function sendNotification(token, title, body, tag, throwOnError = false) {
  try {
    await messaging.send({
      token,
      notification: { title, body },
      webpush: {
        notification: {
          title,
          body,
          icon: 'https://www.gametruckparty.com/images/gametruck-logo.webp',
          badge: 'https://www.gametruckparty.com/images/gametruck-logo.webp',
          tag,
          requireInteraction: true,
          data: { url: 'https://mobile.adp.com' }
        },
        fcmOptions: { link: 'https://mobile.adp.com' }
      }
    });
    console.log(`✅ Notification sent [${tag}] to ${token.substring(0,20)}...`);
    return true;
  } catch(e) {
    console.error('❌ FCM send failed:', e.message, '| token prefix:', token ? token.substring(0,20) : 'null/undefined');
    if (throwOnError) throw e;
    return false;
  }
}

// ─────────────────────────────────────────────
//  SHIFT STATE LOGIC (server-side)
// ─────────────────────────────────────────────
async function processLocationUpdate(employeeId, lat, lng, fcmToken) {
  const empRef = db.collection('employees').doc(employeeId);
  const empDoc = await empRef.get();
  const emp = empDoc.exists ? empDoc.data() : { shiftState: 'IDLE', clockedInAt: null, insideMap: {} };

  const shiftState  = emp.shiftState  || 'IDLE';
  const clockedInAt = emp.clockedInAt || null;
  const insideWasMap = emp.insideMap  || {};
  const newInsideMap = {};
  let   newShiftState  = shiftState;
  let   newClockedInAt = clockedInAt;

  for (const [id, fence] of Object.entries(FENCES)) {
    const dist      = haversine(lat, lng, fence.lat, fence.lng);
    const insideNow = dist <= fence.radius;
    const insideWas = insideWasMap[id] !== undefined ? insideWasMap[id] : null;
    newInsideMap[id] = insideNow;

    // Skip first reading — just establish baseline
    if (insideWas === null) continue;

    const justArrived  = insideNow && !insideWas;
    const justDeparted = !insideNow && insideWas;

    // ── OFFICE ──────────────────────────────
    if (id === 'office') {
      if (justArrived && shiftState === 'IDLE') {
        await sendNotification(fcmToken,
          '📍 Arrived at ' + fence.name,
          "Tap to clock in for your shift.",
          'clock-in-office');
        newShiftState  = 'CLOCKED_IN';
        newClockedInAt = 'office';
      }
      if (justArrived && (shiftState === 'ON_SHIFT' || shiftState === 'RETURNING')) {
        await sendNotification(fcmToken,
          '🏠 Back at ' + fence.name,
          "Don't forget to clock out if you haven't already!",
          'clock-out-office');
        newShiftState = 'RETURNING';
      }
    }

    // ── DEPOT ───────────────────────────────
    if (id === 'depot') {
      if (justArrived) {
        if (shiftState === 'IDLE') {
          await sendNotification(fcmToken,
            '📍 Arrived at ' + fence.name,
            "Tap to clock in for your shift.",
            'clock-in-depot');
          newShiftState  = 'CLOCKED_IN';
          newClockedInAt = 'depot';
        } else if (shiftState === 'CLOCKED_IN') {
          // Came from office — silently move to ON_SHIFT
          newShiftState  = 'ON_SHIFT';
          newClockedInAt = null;
        } else if (shiftState === 'ON_SHIFT') {
          await sendNotification(fcmToken,
            '🏁 Back at ' + fence.name,
            "Submit your fleet report and tap to clock out.",
            'return-depot');
          newShiftState = 'RETURNING';
        }
      }
      if (justDeparted && shiftState === 'CLOCKED_IN') {
        newShiftState = 'ON_SHIFT';
      }
    }
  }

  // Save updated state back to Firestore
  await empRef.set({
    shiftState:  newShiftState,
    clockedInAt: newClockedInAt,
    insideMap:   newInsideMap,
    lastSeen:    new Date().toISOString(),
    fcmToken,
    lat,
    lng
  }, { merge: true });

  return { shiftState: newShiftState, insideMap: newInsideMap };
}

// ─────────────────────────────────────────────
//  ROUTES
// ─────────────────────────────────────────────

// Health check
app.get('/', (req, res) => res.json({ status: 'GameTruck Fleet Server running ✅' }));

// Debug — check what's stored for an employee (safe: only shows token prefix)
app.get('/debug/:employeeId', async (req, res) => {
  try {
    const doc = await db.collection('employees').doc(req.params.employeeId).get();
    if (!doc.exists) return res.json({ exists: false });
    const d = doc.data();
    res.json({
      exists: true,
      shiftState: d.shiftState,
      hasToken: !!d.fcmToken,
      tokenPrefix: d.fcmToken ? d.fcmToken.substring(0, 30) + '...' : null,
      tokenLength: d.fcmToken ? d.fcmToken.length : 0,
      registeredAt: d.registeredAt,
      lastSeen: d.lastSeen,
      insideMap: d.insideMap
    });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// Employee registers their FCM token on login
app.post('/register', async (req, res) => {
  const { employeeId, email, fcmToken } = req.body;
  if (!employeeId || !fcmToken) return res.status(400).json({ error: 'Missing employeeId or fcmToken' });
  try {
    await db.collection('employees').doc(employeeId).set({
      email: email || '',
      fcmToken,
      registeredAt: new Date().toISOString(),
      shiftState: 'IDLE',
      clockedInAt: null,
      insideMap: {}
    }, { merge: true });
    console.log(`✅ Registered FCM token for ${employeeId} (${email})`);
    res.json({ success: true });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// Employee sends location ping
app.post('/location', async (req, res) => {
  const { employeeId, lat, lng, fcmToken } = req.body;
  if (!employeeId || lat === undefined || lng === undefined || !fcmToken) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const result = await processLocationUpdate(employeeId, lat, lng, fcmToken);
    res.json({ success: true, ...result });
  } catch(e) {
    console.error('Location update error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── TEST: simulate geofence arrival or departure ─────────────────
// Forces a state transition without the employee physically moving.
// Body: { employeeId, fenceId: 'office'|'depot', action: 'arrive'|'depart' }
app.post('/test-geofence', async (req, res) => {
  const { employeeId, fenceId, action } = req.body;
  if (!employeeId || !fenceId || !action) {
    return res.status(400).json({ error: 'Missing employeeId, fenceId, or action' });
  }
  const fence = FENCES[fenceId];
  if (!fence) return res.status(400).json({ error: 'Unknown fenceId — use office or depot' });

  try {
    const empDoc = await db.collection('employees').doc(employeeId).get();
    if (!empDoc.exists) return res.status(404).json({ error: 'Employee not registered — open the app first' });
    const { fcmToken } = empDoc.data();
    if (!fcmToken) return res.status(400).json({ error: 'No FCM token on file for this employee' });

    // Set insideMap so the desired transition fires on the next call:
    //   arrive → pretend was outside, use exact fence coords (now inside)
    //   depart → pretend was inside, use a point 2× radius away (now outside)
    const outsideOffset = (fence.radius * 2 + 100) / 111320; // degrees of lat
    const testLat = action === 'arrive' ? fence.lat : fence.lat + outsideOffset;
    const testLng = fence.lng;

    await db.collection('employees').doc(employeeId).set({
      insideMap: { [fenceId]: action === 'arrive' ? false : true }
    }, { merge: true });

    // Validate token works before running geofence logic
    await sendNotification(
      fcmToken,
      action === 'arrive' ? `📍 Arrived at ${fence.name}` : `🚗 Left ${fence.name}`,
      action === 'arrive' ? 'Tap to clock in for your shift.' : 'Shift update from simulator.',
      `test-${fenceId}-${action}`,
      true // throw on error so bad tokens surface immediately
    );

    const result = await processLocationUpdate(employeeId, testLat, testLng, fcmToken);
    res.json({ success: true, simulated: action, fence: fenceId, ...result });
  } catch(e) {
    console.error('Test geofence error:', e);
    const msg = e.message.includes('pattern') || e.message.includes('token') || e.message.includes('registration')
      ? 'FCM token is invalid or expired — sign out, close the app completely, reopen and sign in again to get a fresh token.'
      : e.message;
    res.status(500).json({ error: msg });
  }
});

// Employee submits fleet report — reset shift to IDLE
app.post('/shift-reset', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) return res.status(400).json({ error: 'Missing employeeId' });
  try {
    await db.collection('employees').doc(employeeId).set({
      shiftState: 'IDLE',
      clockedInAt: null
    }, { merge: true });
    res.json({ success: true });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// ─────────────────────────────────────────────
//  START
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚚 GameTruck Fleet Server running on port ${PORT}`));
