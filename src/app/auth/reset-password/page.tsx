'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, CheckCircle, Mail } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err) {
      setError('Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex bg-lemonade relative overflow-hidden">
      {/* Decorative element - bottom left sun rays */}
      <div className="absolute bottom-0 left-0 w-32 h-32 pointer-events-none animate-[fadeIn_1s_ease-out_0.5s_both]">
        <div className="relative w-full h-full">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute bottom-0 left-0 w-1 h-16 bg-gradient-to-t from-orange-squash to-lemon-lime origin-bottom rounded-full"
              style={{
                transform: `rotate(${i * 15 - 30}deg)`,
                opacity: 0.8 - i * 0.05,
              }}
            />
          ))}
        </div>
      </div>

      {/* Left side - Reset Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 relative z-10">
        <div className="w-full max-w-md animate-[fadeInUp_0.7s_ease-out]">
          {/* Back Link */}
          <Link 
            href="/auth/login" 
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-all duration-200 gap-2 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Back to login
          </Link>

          {/* Header */}
          <div className="mb-10">
            <h1 className="text-5xl font-bricolage font-black text-foreground mb-3 tracking-tight">
              Reset Password
            </h1>
            <p className="text-muted-foreground text-lg">
              Enter your email and we'll send you a reset link
            </p>
          </div>

          {success ? (
            <div className="space-y-8 animate-[fadeIn_0.5s_ease-out]">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse"></div>
                  <div className="relative bg-green-100 dark:bg-green-900/30 rounded-full p-6">
                    <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400 animate-[bounceIn_0.6s_ease-out]" />
                  </div>
                </div>
              </div>
              <div className="text-center space-y-3">
                <h3 className="font-bricolage font-bold text-2xl">Check your email</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We've sent a password reset link to your email address. Please check your inbox.
                </p>
              </div>
              <Button
                onClick={() => router.push('/auth/login')}
                className="w-full h-14 rounded-xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-leafy-green hover:bg-leafy-green/90 text-white"
              >
                RETURN TO LOGIN
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
              {error && (
                <Alert variant="destructive" className="animate-[shake_0.3s_ease-in-out] rounded-xl">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              {/* Email Input */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <Mail className="w-5 h-5" />
                </div>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email address"
                  required
                  className="pl-12 h-14 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-14 rounded-xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-leafy-green hover:bg-leafy-green/90 text-white"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    SENDING...
                  </span>
                ) : (
                  'SEND RESET LINK'
                )}
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Right side - Illustration */}
      <div className="hidden lg:flex w-1/2 bg-leafy-green items-center justify-center p-12 relative animate-[fadeIn_0.8s_ease-out]">
        <div className="relative flex items-center justify-center">
          <Image
            src="https://cdn.prod.website-files.com/65ddd761c8f2dc73a352059b/65ddd761c8f2dc73a35205d3_Logos.svg"
            alt="HiKids Logo"
            width={350}
            height={350}
            className="object-contain drop-shadow-2xl transform hover:scale-[1.02] transition-transform duration-500"
            priority
          />
        </div>
        
        {/* Floating elements for visual interest */}
        <div className="absolute top-20 right-20 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-32 left-16 w-24 h-24 bg-white/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 right-8 w-12 h-12 bg-white/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
      </div>
    </div>
  );
}
