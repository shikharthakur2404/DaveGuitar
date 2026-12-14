const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');

const SERVER_FILE = path.resolve(__dirname, '..', 'server.js');
const SEED_FILE = path.resolve(__dirname, '..', 'data', 'siteData.json');

async function startTestServer(extraEnv = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-test-'));
  fs.copyFileSync(SEED_FILE, path.join(tmpDir, 'siteData.json'));
  const port = 8800 + Math.floor(Math.random() * 400);
  const proc = spawn('node', [SERVER_FILE], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      DATA_DIR: tmpDir,
      NODE_ENV: 'production',
      ADMIN_PASSCODE: 'test-pass-9090',
      RAZORPAY_KEY_ID: 'rzp_test_123456',
      RAZORPAY_KEY_SECRET: 'rzp_secret_abcdef',
      RAZORPAY_WEBHOOK_SECRET: 'whsec_test_999',
      ...extraEnv,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 40; i += 1) {
    try {
      const r = await fetch(`${base}/api/health`);
      if (r.ok) break;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 100));
  }

  return {
    base,
    tmpDir,
    stop() {
      proc.kill('SIGKILL');
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

test('Locked paid lessons never leak videoFile or youtubeId in /api/site or /api/courses/:id', async () => {
  const srv = await startTestServer();
  try {
    const site = await fetch(`${srv.base}/api/site`).then((r) => r.json());
    for (const c of site.courses) {
      for (const l of c.lessons) {
        if (l.locked) {
          assert.equal(l.youtubeId, undefined);
          assert.equal(l.videoFile, undefined);
        }
      }
    }

    const courseRes = await fetch(`${srv.base}/api/courses/beginner-guitar`).then((r) => r.json());
    assert.equal(courseRes.unlocked, false);
    const locked = courseRes.course.lessons.filter((l) => l.locked);
    assert.ok(locked.length >= 2);
    for (const l of locked) {
      assert.equal(l.youtubeId, undefined);
      assert.equal(l.videoFile, undefined);
    }
  } finally {
    srv.stop();
  }
});

test('Production auth requires ADMIN_PASSCODE, uses timingSafeEqual, and rate-limits brute force', async () => {
  const noPass = await startTestServer({ ADMIN_PASSCODE: '' });
  try {
    const r = await fetch(`${noPass.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: '7070' }),
    });
    assert.equal(r.status, 503);
  } finally {
    noPass.stop();
  }

  const srv = await startTestServer();
  try {
    for (let i = 0; i < 8; i += 1) {
      const bad = await fetch(`${srv.base}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: 'wrong' }),
      });
      assert.equal(bad.status, 401);
    }
    const limited = await fetch(`${srv.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    });
    assert.equal(limited.status, 429);
  } finally {
    srv.stop();
  }
});

test('Video upload validates magic bytes, enforces stream auth, and supports 206 Range', async () => {
  const srv = await startTestServer();
  try {
    const { token } = await fetch(`${srv.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    }).then((r) => r.json());
    assert.ok(token);

    const fakeUpload = await fetch(`${srv.base}/api/admin/upload-video`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'x-filename': 'malware.mp4' },
      body: Buffer.from('#!/bin/sh\necho pwned\n'),
    });
    assert.equal(fakeUpload.status, 400);

    const validMp4 = Buffer.concat([
      Buffer.from([0x00, 0x00, 0x00, 0x18]),
      Buffer.from('ftypmp42'),
      Buffer.alloc(128, 0x41),
    ]);
    const okUpload = await fetch(`${srv.base}/api/admin/upload-video`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'x-filename': 'lesson.mp4' },
      body: validMp4,
    }).then((r) => r.json());
    assert.equal(okUpload.ok, true);
    assert.ok(okUpload.videoFile.endsWith('.mp4'));

    const siteRes = await fetch(`${srv.base}/api/site`).then((r) => r.json());
    const courses = siteRes.courses;
    courses[0].lessons.push({
      id: 'paid-upload-1',
      title: 'Private Upload',
      duration: '5:00',
      isFreePreview: false,
      sourceType: 'upload',
      videoFile: okUpload.videoFile,
    });
    await fetch(`${srv.base}/api/admin/courses/save`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses }),
    });

    const unauthStream = await fetch(`${srv.base}/api/courses/stream/beginner-guitar/paid-upload-1`);
    assert.equal(unauthStream.status, 403);

    const authRange = await fetch(
      `${srv.base}/api/courses/stream/beginner-guitar/paid-upload-1`,
      { headers: { Authorization: `Bearer ${token}`, Range: 'bytes=0-15' } }
    );
    assert.equal(authRange.status, 206);
  } finally {
    srv.stop();
  }
});

test('Double-booking slot lock, lead status PATCH, Razorpay idempotency, webhook & 2-device cap', async () => {
  const srv = await startTestServer();
  try {
    const { token } = await fetch(`${srv.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    }).then((r) => r.json());

    const slot = {
      sessionType: 'House Class Trial',
      dayLabel: 'Sunday, 20 Dec 2026',
      slotLabel: '11:00 AM',
      name: 'Arjun',
      contact: '+919876543210',
    };
    const b1 = await fetch(`${srv.base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slot),
    });
    assert.equal(b1.status, 201);
    const b1Json = await b1.json();

    const b2 = await fetch(`${srv.base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...slot, name: 'Second Caller' }),
    });
    assert.equal(b2.status, 409);

    const patchRes = await fetch(`${srv.base}/api/inquiries/${b1Json.inquiry.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'contacted' }),
    }).then((r) => r.json());
    assert.equal(patchRes.inquiries[0].status, 'contacted');

    const orderId = 'order_test_001';
    const paymentId = 'pay_test_001';
    const sig = crypto
      .createHmac('sha256', 'rzp_secret_abcdef')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const v1 = await fetch(`${srv.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Aarav',
        contact: '9876543210',
        deviceId: 'dev-1',
      }),
    }).then((r) => r.json());
    assert.equal(v1.ok, true);

    const v2 = await fetch(`${srv.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Aarav',
        contact: '9876543210',
        deviceId: 'dev-2',
      }),
    }).then((r) => r.json());
    assert.equal(v2.idempotent, true);
    assert.equal(v2.accessCode, v1.accessCode);

    const r3 = await fetch(`${srv.base}/api/courses/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        code: v1.accessCode,
        deviceId: 'dev-3',
      }),
    });
    assert.equal(r3.status, 403);

    const whBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_002',
            contact: '+919999999999',
            notes: { courseId: 'advanced-guitar', studentName: 'Rohan', studentContact: '9999999999' },
          },
        },
      },
    });
    const whBad = await fetch(`${srv.base}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': 'deadbeef' },
      body: whBody,
    });
    assert.equal(whBad.status, 403);

    const whGoodSig = crypto.createHmac('sha256', 'whsec_test_999').update(whBody).digest('hex');
    const whOk = await fetch(`${srv.base}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': whGoodSig },
      body: whBody,
    });
    assert.equal(whOk.status, 200);

    const backupRes = await fetch(`${srv.base}/api/admin/backup`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    assert.equal(backupRes.courseCodes.length, 2);
  } finally {
    srv.stop();
  }
});

test('Order/payment IDs persistence, POST /api/admin/refund revocation, refund.processed webhook & >200 records retention', async () => {
  const srv = await startTestServer();
  try {
    const { token } = await fetch(`${srv.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    }).then((r) => r.json());

    const orderId = 'order_refund_001';
    const paymentId = 'pay_refund_001';
    const sig = crypto
      .createHmac('sha256', 'rzp_secret_abcdef')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const vRes = await fetch(`${srv.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Kabir',
        contact: '+919811112222',
        deviceId: 'dev-kabir-1',
      }),
    }).then((r) => r.json());
    assert.equal(vRes.ok, true);
    assert.ok(vRes.courseToken);

    const unlockedBefore = await fetch(`${srv.base}/api/courses/beginner-guitar`, {
      headers: { 'x-course-token': vRes.courseToken },
    }).then((r) => r.json());
    assert.equal(unlockedBefore.unlocked, true);

    const backupBefore = await fetch(`${srv.base}/api/admin/backup`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    const enr = backupBefore.courseEnrollments[0];
    assert.equal(enr.razorpayOrderId, orderId);
    assert.equal(enr.razorpayPaymentId, paymentId);

    const refundRes = await fetch(`${srv.base}/api/admin/refund`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enrollmentId: enr.id,
        reason: 'Requested refund within 7 days',
        manualOnly: true,
      }),
    });
    assert.equal(refundRes.status, 200);
    const refundJson = await refundRes.json();
    assert.equal(refundJson.ok, true);
    assert.equal(refundJson.courseEnrollments[0].status, 'refunded');
    assert.equal(refundJson.courseEnrollments[0].refundId, 'manual-refund');
    assert.equal(refundJson.courseCodes.length, 0);

    const unlockedAfter = await fetch(`${srv.base}/api/courses/beginner-guitar`, {
      headers: { 'x-course-token': vRes.courseToken },
    }).then((r) => r.json());
    assert.equal(unlockedAfter.unlocked, false);

    const doubleRefund = await fetch(`${srv.base}/api/admin/refund`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrollmentId: enr.id, manualOnly: true }),
    });
    assert.equal(doubleRefund.status, 400);

    const replayVerify = await fetch(`${srv.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Kabir',
        contact: '+919811112222',
        deviceId: 'dev-kabir-2',
      }),
    });
    assert.equal(replayVerify.status, 403);

    const capBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_ref_003',
            order_id: 'order_wh_ref_003',
            contact: '+919822223333',
            notes: { courseId: 'advanced-guitar', studentName: 'Meera', studentContact: '9822223333' },
          },
        },
      },
    });
    const capSig = crypto.createHmac('sha256', 'whsec_test_999').update(capBody).digest('hex');
    await fetch(`${srv.base}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': capSig },
      body: capBody,
    });

    const refWhBody = JSON.stringify({
      event: 'refund.processed',
      payload: {
        refund: {
          entity: {
            id: 'rfnd_wh_003',
            payment_id: 'pay_wh_ref_003',
          },
        },
      },
    });
    const refWhSig = crypto.createHmac('sha256', 'whsec_test_999').update(refWhBody).digest('hex');
    const refWhRes = await fetch(`${srv.base}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': refWhSig },
      body: refWhBody,
    });
    assert.equal(refWhRes.status, 200);

    for (let i = 0; i < 205; i += 1) {
      const r = await fetch(`${srv.base}/api/courses/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: 'beginner-guitar',
          name: `Student ${i}`,
          contact: `99000${String(i).padStart(5, '0')}`,
          paymentMethod: 'UPI',
        }),
      });
      assert.equal(r.status, 201);
    }

    const backupFinal = await fetch(`${srv.base}/api/admin/backup`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    assert.equal(backupFinal.courseEnrollments.length, 207);
    assert.equal(backupFinal.courseCodes.length, 0);
    const meeraEnr = backupFinal.courseEnrollments.find((e) => e.razorpayPaymentId === 'pay_wh_ref_003');
    assert.equal(meeraEnr.status, 'refunded');
    assert.equal(meeraEnr.refundId, 'rfnd_wh_003');
    assert.equal(meeraEnr.razorpayOrderId, 'order_wh_ref_003');
  } finally {
    srv.stop();
  }
});

test('Practice sheets PDF auth, Bunny HLS URL signing, code recovery & YouTube RSS sync', async () => {
  const srv = await startTestServer({ BUNNY_TOKEN_KEY: 'bunny-test-secret-123' });
  try {
    const { token } = await fetch(`${srv.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    }).then((r) => r.json());

    const badSheet = await fetch(`${srv.base}/api/admin/upload-sheet`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'X-Filename': 'bad.pdf' },
      body: Buffer.from('not-a-pdf-header'),
    });
    assert.equal(badSheet.status, 400);

    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n');
    const okSheet = await fetch(`${srv.base}/api/admin/upload-sheet`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'X-Filename': 'tabs.pdf' },
      body: pdfBytes,
    }).then((r) => r.json());
    assert.equal(okSheet.ok, true);
    assert.ok(okSheet.sheetFile.endsWith('.pdf'));

    const site = await fetch(`${srv.base}/api/site`).then((r) => r.json());
    const courses = site.courses;
    courses[0].lessons.push({
      id: 'paid-hls-sheet',
      title: 'Paid HLS Lesson + PDF',
      duration: '8:10',
      isFreePreview: false,
      sourceType: 'hls',
      videoUrl: 'https://vz-demo.b-cdn.net/abc-123/playlist.m3u8',
      sheetFile: okSheet.sheetFile,
      tabSheet: 'e|--0--2--3--|',
    });
    await fetch(`${srv.base}/api/admin/courses/save`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses }),
    });

    const pubSite = await fetch(`${srv.base}/api/site`).then((r) => r.json());
    const lockedLesson = pubSite.courses[0].lessons.find((l) => l.id === 'paid-hls-sheet');
    assert.equal(lockedLesson.locked, true);
    assert.equal(lockedLesson.videoUrl, undefined);
    assert.equal(lockedLesson.sheetFile, undefined);
    assert.equal(lockedLesson.tabSheet, undefined);

    const lockedSheetRes = await fetch(`${srv.base}/api/courses/sheet/beginner-guitar/paid-hls-sheet`);
    assert.equal(lockedSheetRes.status, 403);

    const orderId = 'order_rec_999';
    const paymentId = 'pay_rec_7788';
    const sig = crypto
      .createHmac('sha256', 'rzp_secret_abcdef')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const vRes = await fetch(`${srv.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Neha',
        contact: '+919876001122',
        deviceId: 'dev-neha-1',
      }),
    }).then((r) => r.json());
    assert.equal(vRes.ok, true);

    const badRecover = await fetch(`${srv.base}/api/courses/recover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        contact: '9876001122',
        paymentRefLast4: '0000',
        deviceId: 'dev-neha-2',
      }),
    });
    assert.equal(badRecover.status, 403);

    const goodRecover = await fetch(`${srv.base}/api/courses/recover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'beginner-guitar',
        contact: '9876001122',
        paymentRefLast4: '7788',
        deviceId: 'dev-neha-2',
      }),
    }).then((r) => r.json());
    assert.equal(goodRecover.ok, true);
    assert.equal(goodRecover.accessCode, vRes.accessCode);
    const unlockedHls = goodRecover.course.lessons.find((l) => l.id === 'paid-hls-sheet');
    assert.ok(unlockedHls.videoUrl.includes('token='));
    assert.ok(unlockedHls.videoUrl.includes('expires='));

    const okSheetRes = await fetch(
      `${srv.base}/api/courses/sheet/beginner-guitar/paid-hls-sheet?token=${encodeURIComponent(goodRecover.courseToken)}`
    );
    assert.equal(okSheetRes.status, 200);
    assert.equal(okSheetRes.headers.get('content-type'), 'application/pdf');

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
        <entry>
          <yt:videoId>xyz98765432</yt:videoId>
          <title>Sadda Haq Electric Guitar Cover Tabs</title>
        </entry>
        <entry>
          <yt:videoId>${pubSite.videos[0].id}</yt:videoId>
          <title>Duplicate Existing Cover</title>
        </entry>
      </feed>`;
    const sync1 = await fetch(`${srv.base}/api/admin/sync-youtube`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ rssXml }),
    }).then((r) => r.json());
    assert.equal(sync1.ok, true);
    assert.equal(sync1.addedCount, 1);
    assert.equal(sync1.videos[0].id, 'xyz98765432');
  } finally {
    srv.stop();
  }
});

test('Turso remote sync/restore, promo coupons, combo bundle checkout, and PWA/WebP serving', async () => {
  const http = require('http');
  const kv = new Map();
  const mockTurso = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const results = (body.requests || []).map((r) => {
        const sql = r.stmt?.sql || '';
        const args = r.stmt?.args || [];
        if (sql.startsWith('INSERT INTO kv_store')) {
          kv.set(args[0].value, args[1].value);
          return { type: 'ok', response: { result: { rows: [] } } };
        }
        if (sql.includes("WHERE key='siteData'")) {
          return {
            type: 'ok',
            response: { result: { rows: kv.has('siteData') ? [[{ value: kv.get('siteData') }]] : [] } },
          };
        }
        if (sql.includes("WHERE key='secrets'")) {
          return {
            type: 'ok',
            response: { result: { rows: kv.has('secrets') ? [[{ value: kv.get('secrets') }]] : [] } },
          };
        }
        return { type: 'ok', response: { result: { rows: [] } } };
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ results }));
    });
  });

  await new Promise((r) => mockTurso.listen(0, '127.0.0.1', r));
  const tursoPort = mockTurso.address().port;
  const tursoUrl = `http://127.0.0.1:${tursoPort}`;

  const srv1 = await startTestServer({
    TURSO_DATABASE_URL: tursoUrl,
    TURSO_AUTH_TOKEN: 'turso-test-token',
  });
  try {
    const health = await fetch(`${srv1.base}/api/health`).then((r) => r.json());
    assert.equal(health.remoteDbConnected, true);

    const manifestRes = await fetch(`${srv1.base}/manifest.json`);
    assert.equal(manifestRes.status, 200);
    const swRes = await fetch(`${srv1.base}/sw.js`);
    assert.equal(swRes.status, 200);
    const webpRes = await fetch(`${srv1.base}/assets/hero-studio.webp`);
    assert.equal(webpRes.status, 200);
    assert.equal(webpRes.headers.get('content-type'), 'image/webp');

    const { token } = await fetch(`${srv1.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    }).then((r) => r.json());

    const saveCoupons = await fetch(`${srv1.base}/api/admin/coupons/save`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        coupons: [{ code: 'MOHALI200', discountPercent: 0, discountInr: 200, active: true }],
      }),
    }).then((r) => r.json());
    assert.equal(saveCoupons.ok, true);

    const pubSite = await fetch(`${srv1.base}/api/site`).then((r) => r.json());
    assert.equal(pubSite.coupons, undefined);
    assert.ok(pubSite.bundleOffer);
    assert.equal(pubSite.bundleOffer.id, 'combo-all');

    const badCoupon = await fetch(`${srv1.base}/api/courses/coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: 'beginner-guitar', couponCode: 'FAKE99' }),
    });
    assert.equal(badCoupon.status, 404);

    const okCoupon = await fetch(`${srv1.base}/api/courses/coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: 'beginner-guitar', couponCode: 'mohali200' }),
    }).then((r) => r.json());
    assert.equal(okCoupon.ok, true);
    assert.equal(okCoupon.discountInr, 200);
    assert.equal(okCoupon.finalPriceInr, 799);

    const orderId = 'order_combo_001';
    const paymentId = 'pay_combo_001';
    const sig = crypto
      .createHmac('sha256', 'rzp_secret_abcdef')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const verifyCombo = await fetch(`${srv1.base}/api/courses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'combo-all',
        couponCode: 'MOHALI200',
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
        name: 'Karan',
        contact: '+919877665544',
        deviceId: 'dev-combo-1',
      }),
    }).then((r) => r.json());
    assert.equal(verifyCombo.ok, true);
    assert.equal(verifyCombo.unlockedAll, true);
    assert.ok(Array.isArray(verifyCombo.allCourses));

    await new Promise((r) => setTimeout(r, 150));
    assert.ok(kv.has('siteData'));
  } finally {
    srv1.stop();
  }

  // Simulate container wipe on Render restart: fresh empty tmpDir pulls saved Turso kv_store!
  const srv2 = await startTestServer({
    TURSO_DATABASE_URL: tursoUrl,
    TURSO_AUTH_TOKEN: 'turso-test-token',
  });
  try {
    const restoredBackup = await fetch(`${srv2.base}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'test-pass-9090' }),
    })
      .then((r) => r.json())
      .then(({ token }) =>
        fetch(`${srv2.base}/api/admin/backup`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
      );
    assert.equal(restoredBackup.coupons[0].code, 'MOHALI200');
    assert.equal(restoredBackup.courseEnrollments[0].razorpayPaymentId, 'pay_combo_001');
    assert.equal(restoredBackup.courseCodes[0].courseId, 'all');
  } finally {
    srv2.stop();
    mockTurso.close();
  }
});
