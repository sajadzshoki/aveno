/**
 * Simulated Service Layer for AVENO Prototype
 *
 * All operations here simulate asynchronous network requests, OTP verification,
 * and payment gateway interactions locally. Replace these functions with real
 * backend endpoints when deploying to production.
 */

import { generateSimRefCode, toLatinDigits } from '../utils/persian';

export const DEMO_OTP_CODE = '12345';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function requestSimulatedOtp(phone: string): Promise<{
  ok: boolean;
  demoCode: string;
  phone: string;
}> {
  await sleep(480);
  return {
    ok: true,
    demoCode: DEMO_OTP_CODE,
    phone,
  };
}

export async function verifySimulatedOtp(inputCode: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  await sleep(420);
  const clean = toLatinDigits(inputCode).replace(/\s/g, '');
  if (clean.length < 5) {
    return { ok: false, error: 'لطفاً کد ۵ رقمی تأیید را کامل وارد کنید.' };
  }
  if (clean !== DEMO_OTP_CODE) {
    return {
      ok: false,
      error: 'کد واردشده نادرست است. در نسخه آزمایشی از کد ۱۲۳۴۵ استفاده کنید.',
    };
  }
  return { ok: true };
}

export interface SimulatedPaymentResult {
  ok: boolean;
  isSimulated: true;
  referenceCode?: string;
  error?: string;
  timestamp: string;
}

export async function processSimulatedPayment(options: {
  amount: number;
  shouldFail?: boolean;
}): Promise<SimulatedPaymentResult> {
  await sleep(850);
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  if (options.shouldFail) {
    return {
      ok: false,
      isSimulated: true,
      error: 'تراکنش آزمایشی ناموفق شبیه‌سازی شد. هیچ وجهی کسر نشده است؛ می‌توانید دوباره تلاش کنید.',
      timestamp: time,
    };
  }

  return {
    ok: true,
    isSimulated: true,
    referenceCode: generateSimRefCode(),
    timestamp: time,
  };
}
