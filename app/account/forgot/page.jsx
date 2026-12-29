import { redirect } from 'next/navigation';
import { whatsapp } from '../../clinic';
import { currentCustomer } from '../../lib/customer-auth';
import { safeNext } from '../../lib/customer-next';
import ForgotPassword from '../ForgotPassword';

export const metadata = { title: 'Forgot password', robots: { index: false, follow: false } };

const notices = {
  invalid: 'Enter a 10-digit mobile number, the email on the account, and a new password of at least 8 characters. Both password fields must match.',
  pending: 'This mobile number and email did not match the same account. A request has gone to the clinic. After they verify you, they will share a 6-digit code to set a new password.',
  code: 'The code did not match or has expired. Use the registered mobile number and ask the clinic for a new code if needed.',
};

export default async function ForgotPage({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await currentCustomer()) redirect(next);
  const phone = /^\d{10}$/.test(String(query.phone || '')) ? String(query.phone) : '';
  const email = String(query.email || '').trim().toLowerCase();
  const step = query.notice === 'pending' || query.notice === 'code' ? 'code' : 'request';
  return <ForgotPassword
    next={next}
    phone={phone}
    email={email}
    step={step}
    notice={notices[query.notice] || ''}
    clinicWhatsApp={whatsapp('Namaste, password reset ke liye identity verify karna hai. Mera registered mobile ' + (phone || '') + ' aur email ' + (email || '') + ' hai.')}
  />;
}
