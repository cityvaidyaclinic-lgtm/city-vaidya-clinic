'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { completePasswordReset, requestPasswordReset } from './actions';

function Submit({ label }) {
  const { pending } = useFormStatus();
  return <button className="button auth-submit" type="submit" disabled={pending}>{pending ? 'Please wait…' : label}</button>;
}

export default function ForgotPassword({ next, notice, phone, email, clinicWhatsApp, step }) {
  const [showPassword, setShowPassword] = useState(false);
  const nextQuery = encodeURIComponent(next);
  const codeStep = step === 'code';

  return <section className="auth-page">
    <div className="shell auth-shell">
      <aside className="auth-aside">
        <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={92} height={62} />
        <p className="eyebrow">City Vaidya Clinic</p>
        <h2>Reset password</h2>
        <p>{codeStep
          ? 'The clinic is verifying this request. After they confirm it is you, they will share a 6-digit code. Use that code with a new password.'
          : 'If the registered mobile number and email both match, the password updates immediately. If they do not match, the clinic gets a request and must verify you first.'}</p>
      </aside>
      <div className="auth-panel">
        <h1>Forgot password</h1>
        <p>{codeStep
          ? 'Enter the registered mobile number, the clinic code, and a new password.'
          : 'Enter the mobile number and email on the account, then choose a new password.'}</p>
        {notice && <p className="auth-alert" role="status">{notice}</p>}
        {codeStep
          ? <form className="auth-form" action={completePasswordReset}>
            <input type="hidden" name="next" value={next} />
            <label>Mobile number
              <span className="auth-field">
                <span>+91</span>
                <input name="phone" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" defaultValue={phone} />
              </span>
            </label>
            <label>Email (optional)
              <span className="auth-field">
                <input name="email" type="email" maxLength={120} autoComplete="email" defaultValue={email} />
              </span>
            </label>
            <label>Clinic verification code
              <span className="auth-field">
                <input name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" />
              </span>
            </label>
            <label>New password
              <span className="auth-field auth-field-password">
                <input type={showPassword ? 'text' : 'password'} name="password" required minLength={8} maxLength={72} autoComplete="new-password" />
                <button type="button" className="auth-toggle" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
              </span>
            </label>
            <label>Confirm password
              <span className="auth-field auth-field-password">
                <input type={showPassword ? 'text' : 'password'} name="confirm" required minLength={8} maxLength={72} autoComplete="new-password" />
              </span>
            </label>
            <Submit label="Set new password" />
          </form>
          : <form className="auth-form" action={requestPasswordReset}>
            <input type="hidden" name="next" value={next} />
            <label>Mobile number
              <span className="auth-field">
                <span>+91</span>
                <input name="phone" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" />
              </span>
            </label>
            <label>Email
              <span className="auth-field">
                <input name="email" type="email" required maxLength={120} autoComplete="email" />
              </span>
            </label>
            <label>New password
              <span className="auth-field auth-field-password">
                <input type={showPassword ? 'text' : 'password'} name="password" required minLength={8} maxLength={72} autoComplete="new-password" />
                <button type="button" className="auth-toggle" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
              </span>
            </label>
            <label>Confirm password
              <span className="auth-field auth-field-password">
                <input type={showPassword ? 'text' : 'password'} name="confirm" required minLength={8} maxLength={72} autoComplete="new-password" />
              </span>
            </label>
            <Submit label="Update password" />
          </form>}
        {codeStep && <p className="auth-help">Message the clinic on WhatsApp: <a href={clinicWhatsApp}>+91 90448 36602</a></p>}
        <p className="auth-switch">Remembered it? <Link className="text-link" href={'/login?next=' + nextQuery}>Back to sign in</Link></p>
        <p className="auth-help">Need help? Call the clinic on <a href="tel:+919044836602">+91 90448 36602</a>.</p>
      </div>
    </div>
  </section>;
}
