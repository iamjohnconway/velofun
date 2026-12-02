'use client';
import { useEffect, useRef, useState } from 'react';
import { UNIVERSITIES, fa } from '@/lib/data';
import { actions } from '@/lib/store';
import { IC, Icon } from './ui';

const DEMO_CODE = '12345';
const toEn = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

/**
 * Sign-up: name → mobile → one-time code → university → gender.
 * The code is a demo (no SMS is sent); it is shown on screen.
 * Choosing a gender switches the app's dominant colour right away (blue / pink).
 */
export default function Login({ onDone }) {
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const [left, setLeft] = useState(0);
  const [uni, setUni] = useState('nit');
  const [gender, setGender] = useState(null);
  const codeRef = useRef(null);

  const phoneEn = toEn(phone).replace(/\D/g, '');
  const phoneOk = /^09\d{9}$/.test(phoneEn);
  const nameOk = first.trim().length >= 2 && last.trim().length >= 2;

  useEffect(() => {
    if (step !== 2) return undefined;
    setLeft(60);
    const t = setInterval(() => setLeft((x) => (x > 0 ? x - 1 : 0)), 1000);
    codeRef.current?.focus();
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => {
    const c = toEn(code);
    if (c.length < 5) return;
    if (c === DEMO_CODE) {
      const t = setTimeout(() => setStep(3), 350);
      return () => clearTimeout(t);
    }
    setBad(true);
    const t = setTimeout(() => {
      setBad(false);
      setCode('');
    }, 650);
    return () => clearTimeout(t);
  }, [code]);

  const pickGender = (g) => {
    setGender(g);
    actions.setAccent(g === 'female' ? 'pink' : 'blue');
  };

  const steps = ['نام', 'موبایل', 'کد', 'دانشگاه', 'جنسیت'];
  const next = () => setStep((s) => s + 1);

  return (
    <section className="login" aria-label="ورود به ولوفان">
      <div className="login-top">
        {step > 0 ? (
          <button type="button" className="icon-btn glass sq" onClick={() => setStep((s) => s - 1)} aria-label="مرحلهٔ قبل">
            <Icon d={IC.back} size={20} stroke={2} />
          </button>
        ) : (
          <span className="login-logo" aria-hidden="true">V</span>
        )}
        <div className="login-progress" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label={`مرحلهٔ ${fa(step + 1)} از ۵: ${steps[step]}`}>
          {steps.map((s, i) => (
            <span key={s} className={i < step ? 'done' : i === step ? 'cur' : ''} />
          ))}
        </div>
      </div>

      <div className="login-body" key={step}>
        {step === 0 && (
          <>
            <h1>سلام! بیا آشنا شیم</h1>
            <p className="login-sub">ولوفان جاهای خوب اطراف دانشگاه رو پیدا می‌کنه. اول اسمت رو بگو.</p>
            <label className="field">
              <span>نام</span>
              <input value={first} onChange={(e) => setFirst(e.target.value)} placeholder="مثلاً سارا" autoComplete="given-name" />
            </label>
            <label className="field">
              <span>نام خانوادگی</span>
              <input value={last} onChange={(e) => setLast(e.target.value)} placeholder="مثلاً رضایی" autoComplete="family-name" />
            </label>
            <button type="button" className="btn btn-primary btn-lg" disabled={!nameOk} onClick={next}>ادامه</button>
          </>
        )}

        {step === 1 && (
          <>
            <h1>شمارهٔ موبایلت؟</h1>
            <p className="login-sub">یه کد ورود برات می‌فرستیم. شماره‌ت جایی نمایش داده نمی‌شه.</p>
            <label className="field">
              <span>شمارهٔ موبایل</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="09xx xxx xxxx" autoComplete="tel" />
            </label>
            {phone && !phoneOk && <p className="field-hint">شماره باید ۱۱ رقم باشه و با ۰۹ شروع بشه.</p>}
            <button type="button" className="btn btn-primary btn-lg" disabled={!phoneOk} onClick={next}>ارسال کد</button>
          </>
        )}

        {step === 2 && (
          <>
            <h1>کد ورود</h1>
            <p className="login-sub">کد ۵ رقمی فرستاده‌شده به <bdi dir="ltr">{phoneEn}</bdi> رو وارد کن.</p>
            <div className="otp-demo" role="note">
              <Icon d={IC.sparkle} size={15} stroke={2} />
              نسخهٔ نمایشی: پیامکی فرستاده نمی‌شه. کد: <b dir="ltr">{fa(DEMO_CODE)}</b>
              <button type="button" className="link-btn" onClick={() => setCode(DEMO_CODE)}>پرکردن خودکار</button>
            </div>
            <label className={`otp ${bad ? 'is-bad' : ''}`} aria-label="کد ورود">
              <input
                ref={codeRef}
                value={code}
                onChange={(e) => setCode(toEn(e.target.value).replace(/\D/g, '').slice(0, 5))}
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                maxLength={5}
              />
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={`otp-box ${i === code.length ? 'cur' : ''} ${code[i] ? 'has' : ''}`} aria-hidden="true">
                  {code[i] ? fa(code[i]) : ''}
                </span>
              ))}
            </label>
            {bad && <p className="field-hint bad" role="alert">کد اشتباهه. دوباره امتحان کن.</p>}
            <p className="login-resend">
              {left > 0 ? `ارسال دوباره تا ${fa(left)} ثانیهٔ دیگه` : <button type="button" className="link-btn" onClick={() => setStep(2)}>ارسال دوبارهٔ کد</button>}
            </p>
            <button type="button" className="link-btn" onClick={() => setStep(1)}>شماره رو اشتباه زدم</button>
          </>
        )}

        {step === 3 && (
          <>
            <h1>کدوم دانشگاهی؟</h1>
            <p className="login-sub">نقشه اول روی اطراف دانشگاهت باز می‌شه. بعداً از پروفایل عوض می‌شه.</p>
            <div className="choice-list" role="radiogroup" aria-label="دانشگاه">
              {UNIVERSITIES.map((u) => (
                <button key={u.id} type="button" role="radio" aria-checked={uni === u.id} className={`choice ${uni === u.id ? 'on' : ''}`} onClick={() => setUni(u.id)}>
                  <span className="choice-ico sq">
                    <Icon d={IC.campus} size={20} />
                  </span>
                  <span className="choice-txt">
                    <b>{u.name}</b>
                    <small>{u.city}</small>
                  </span>
                  <span className="choice-check" aria-hidden="true">
                    <Icon d={IC.check} size={14} stroke={3} />
                  </span>
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-primary btn-lg" onClick={next}>ادامه</button>
          </>
        )}

        {step === 4 && (
          <>
            <h1>یه سؤال آخر</h1>
            <p className="login-sub">جنسیتت رو انتخاب کن. رنگ غالب برنامه با همین انتخاب تنظیم می‌شه.</p>
            <div className="gender" role="radiogroup" aria-label="جنسیت">
              {[
                ['male', 'پسر', 'آبی'],
                ['female', 'دختر', 'صورتی'],
              ].map(([id, label, color]) => (
                <button key={id} type="button" role="radio" aria-checked={gender === id} className={`gender-card sq g-${id} ${gender === id ? 'on' : ''}`} onClick={() => pickGender(id)}>
                  <span className="gender-orb" aria-hidden="true" />
                  <b>{label}</b>
                  <small>رنگ اصلی: {color}</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!gender}
              onClick={() => onDone({ first: first.trim(), last: last.trim(), phone: phoneEn, uni, gender })}
            >
              بزن بریم
            </button>
          </>
        )}
      </div>
    </section>
  );
}
