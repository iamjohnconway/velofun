'use client';
import { useEffect, useRef, useState } from 'react';
import { UNIVERSITIES, fa } from '@/lib/data';
import { actions } from '@/lib/store';
import { IC, Icon } from './ui';

const DEMO_CODE = '12345';
const toEn = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

/**
 * Sign-up: name → mobile → one-time code → gender → "are you a student?".
 * "No" signs in as a regular user; "yes" asks for the university or school first.
 * The code is a demo (no SMS is sent); it is shown on screen.
 * The screen starts in a soft blue / pink / white mix; choosing a gender
 * turns the whole screen to that colour.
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
  const [uniName, setUniName] = useState('');
  const [school, setSchool] = useState('');
  const [isStudent, setIsStudent] = useState(null); // null · true
  const [kind, setKind] = useState('uni'); // 'uni' (دانشجو) · 'school' (دانش‌آموز)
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

  const verify = () => {
    if (toEn(code) === DEMO_CODE) return setStep(3);
    setBad(true);
    setTimeout(() => {
      setBad(false);
      setCode('');
      codeRef.current?.focus();
    }, 650);
  };

  const pickGender = (g) => {
    setGender(g);
    actions.setAccent(g === 'female' ? 'pink' : 'blue');
  };

  const steps = ['نام', 'موبایل', 'کد', 'جنسیت', 'تحصیل'];
  const next = () => setStep((s) => s + 1);
  const base = { first: first.trim(), last: last.trim(), phone: phoneEn, gender };
  const finish = (extra) => onDone({ ...base, ...extra });
  const orgOk = kind === 'uni' ? Boolean(uni || uniName.trim()) : school.trim().length >= 2;
  const back = () => {
    if (step === 4 && isStudent) return setIsStudent(null);
    setStep((s) => s - 1);
  };

  return (
    <section className={`login ${gender ? `lg-${gender}` : 'lg-mix'}`} aria-label="ورود به ولوفان">
      <div className="login-bg" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>
      <div className="login-top">
        {step > 0 ? (
          <button type="button" className="icon-btn glass sq" onClick={back} aria-label="مرحلهٔ قبل">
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

      <div className="login-body" key={`${step}-${isStudent}`}>
        {step === 0 && (
          <>
            <h1>سلام! بیا آشنا شیم</h1>
            <p className="login-sub">ولوفان جاهای خوب اطراف دانشگاه رو پیدا می‌کنه. اول اسمت رو بگو.</p>
            <label className="field">
              <span>نام</span>
              <input value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" />
            </label>
            <label className="field">
              <span>نام خانوادگی</span>
              <input value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" />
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
                onKeyDown={(e) => e.key === 'Enter' && code.length === 5 && verify()}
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
            <button type="button" className="btn btn-primary btn-lg" disabled={code.length < 5} onClick={verify}>تأیید</button>
            <p className="login-resend">
              {left > 0 ? `ارسال دوباره تا ${fa(left)} ثانیهٔ دیگه` : <button type="button" className="link-btn" onClick={() => setStep(2)}>ارسال دوبارهٔ کد</button>}
            </p>
            <button type="button" className="link-btn" onClick={() => setStep(1)}>شماره رو اشتباه زدم</button>
          </>
        )}

        {step === 3 && (
          <>
            <h1>پسری یا دختر؟</h1>
            <p className="login-sub">رنگ غالب برنامه با همین انتخاب تنظیم می‌شه.</p>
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
            <button type="button" className="btn btn-primary btn-lg" disabled={!gender} onClick={next}>ادامه</button>
          </>
        )}

        {step === 4 && !isStudent && (
          <>
            <h1>دانشجو یا دانش‌آموزی؟</h1>
            <p className="login-sub">اگه هستی، جاهای اطراف دانشگاه یا مدرسه‌ت رو اول نشونت می‌دیم.</p>
            <div className="yesno">
              <button type="button" className="yesno-card sq" onClick={() => setIsStudent(true)}>
                <span className="choice-ico sq"><Icon d={IC.campus} size={22} /></span>
                <b>آره</b>
                <small>دانشجو یا دانش‌آموزم</small>
              </button>
              <button type="button" className="yesno-card sq" onClick={() => finish({ role: 'regular', uni: 'nit' })}>
                <span className="choice-ico sq"><Icon d={IC.user} size={22} /></span>
                <b>نه</b>
                <small>مستقیم برو داخل</small>
              </button>
            </div>
          </>
        )}

        {step === 4 && isStudent && (
          <>
            <h1>{kind === 'uni' ? 'کدوم دانشگاه؟' : 'کدوم مدرسه؟'}</h1>
            <div className="seg-pick" role="radiogroup" aria-label="مقطع">
              {[
                ['uni', 'دانشجو'],
                ['school', 'دانش‌آموز'],
              ].map(([id, label]) => (
                <button key={id} type="button" role="radio" aria-checked={kind === id} className={kind === id ? 'on' : ''} onClick={() => setKind(id)}>
                  {label}
                </button>
              ))}
            </div>
            {kind === 'uni' ? (
              <>
                <div className="choice-list" role="radiogroup" aria-label="دانشگاه">
                  {UNIVERSITIES.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      role="radio"
                      aria-checked={uni === u.id}
                      className={`choice ${uni === u.id ? 'on' : ''}`}
                      onClick={() => {
                        setUni(u.id);
                        setUniName('');
                      }}
                    >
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
                <label className="field">
                  <span>دانشگاهت توی لیست نیست؟ اسمش رو بنویس</span>
                  <input
                    value={uniName}
                    onChange={(e) => {
                      setUniName(e.target.value);
                      setUni(e.target.value.trim() ? '' : 'nit');
                    }}
                  />
                </label>
              </>
            ) : (
              <label className="field">
                <span>اسم مدرسه</span>
                <input value={school} onChange={(e) => setSchool(e.target.value)} autoFocus />
              </label>
            )}
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!orgOk}
              onClick={() =>
                finish(kind === 'uni' ? { role: 'student', uni: uni || 'nit', uniName: uni ? '' : uniName.trim() } : { role: 'pupil', uni: 'nit', school: school.trim() })
              }
            >
              ورود به ولوفان
            </button>
          </>
        )}
      </div>
    </section>
  );
}
