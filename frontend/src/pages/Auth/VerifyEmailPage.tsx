import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import toast from 'react-hot-toast'
import { authService } from '../../services/authService';
import { ShieldCheck, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react'
import { useMutation, useQueryClient } from 'react-query'
export default function VerifyEmailPage() {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading] = useState(false)
  const [timer, setTimer] = useState(60) // مؤقت لإعادة الإرسال
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const location = useLocation();
  const { t, dir } = useTranslation()
  const navigate = useNavigate()
  const isRTL = dir === 'rtl'

  // مؤقت تنازلي لإعادة إرسال الرمز
  const [email, setEmail] = useState(() => {
    const stateEmail = location.state?.email;
    const savedEmail = sessionStorage.getItem('pending_verify_email');
    
    return stateEmail || savedEmail || '';
  });

  // حفظ الإيميل في sessionStorage بمجرد وصوله لأول مرة
  useEffect(() => {
    if (location.state?.email) {
      sessionStorage.setItem('pending_verify_email', location.state.email);
    }
  }, [location.state?.email]);

  // حماية: إذا لم يجد الإيميل في أي مكان، يعيده للتسجيل
  useEffect(() => {
    if (!email) {
      toast.error("حدث خطأ في استعادة البيانات، يرجى التسجيل مرة أخرى");
      navigate('/register');
    }
  }, [email, navigate]);
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  // معالجة الكتابة في المربعات
  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return // قبول الأرقام فقط

    const newCode = [...code]
    newCode[index] = value.substring(value.length - 1) // نأخذ آخر رقم فقط
    setCode(newCode)

    // الانتقال للمربع التالي تلقائياً
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  // معالجة الحذف (Backspace)
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault()
    const verificationCode = code.join('')

    if (verificationCode.length < 6) {
      toast.error(t('auth.verify.incompleteCode'))
      return
    }
      
     verityEmailMutation.mutateAsync({gmail: email, code: verificationCode })
  

  }
    const verityEmailMutation = useMutation(
    (data: { gmail: string; code: string }) =>
      authService.verifyEmail( { Email: data.gmail, Code: data.code }),
    {
      onSuccess: () => {
      
       toast.success(t('auth.verify.success'));
         navigate('/login')
      },
      onError: (error: any) => {
       
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('auth.verify.invalidCode'))
          setIsLoading(false);
        return
      },
    }
  )

const handleResend = async () => {
  try {
    // await authService.resendCode(email);
    // toast.success(t('auth.verify.codeResent'));
    await reSendCodeMutation.mutateAsync(email)
    setTimer(60); // إعادة تشغيل العداد
  } catch (error) {
    //toast.error(t('auth.verify.resendError'));
  }
};

    const reSendCodeMutation = useMutation(
    (data: string) =>
      authService.resendCode(data),
    {
      onSuccess: () => {
      
       toast.success(t('auth.verify.codeSentSuccess'));
      },
      onError: (error: any) => {
       
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('auth.verify.resendError'))
      },
    }
  )
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[var(--color-bg)]">
      <div className="max-w-md w-full space-y-8 p-8 bg-[var(--color-surface)] rounded-2xl shadow-xl border border-[var(--color-border)]">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-indigo-100 mb-4">
            <ShieldCheck className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--color-text)]">{t('auth.verify.title')}</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{t('auth.verify.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="flex justify-center gap-2 sm:gap-4" dir="ltr">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                className="w-10 h-12 sm:w-12 sm:h-14 text-center text-2xl font-bold border-2 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-[var(--color-bg)] text-[var(--color-text)]"
                disabled={verityEmailMutation.isLoading}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={verityEmailMutation.isLoading}
            className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 font-semibold"
          >
            {verityEmailMutation.isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t('auth.verify.submit')}
          </button>
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-[var(--color-muted)]">
            {t('auth.verify.noCode')}{' '}
            <button 
              onClick={handleResend}
              disabled={timer > 0 || isLoading}
              className="text-indigo-600 font-medium disabled:opacity-50 hover:underline"
            >
              {timer > 0 ? `${t('auth.verify.resendIn')} ${timer}s` : t('auth.verify.resendNow')}
            </button>
          </p>
          
          <button 
            onClick={() => navigate('/register')}
            className="flex items-center justify-center gap-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] mx-auto"
          >
            {isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            {t('auth.verify.backToRegister')}
          </button>
        </div>
      </div>
    </div>
  )
}