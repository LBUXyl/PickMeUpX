'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { toast } from 'sonner';
import { User, Lock } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle, signInWithOutlook } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      toast.success('Signed in with Google');
      router.push('/portal');
    } catch (err) {
      setError('Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleOutlookSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithOutlook();
      toast.success('Signed in with Outlook');
      router.push('/portal');
    } catch (err) {
      setError('Failed to sign in with Outlook');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const user = await signIn(email, password);
      
      if (email === 'admin' && password === 'admin') {
        toast.success('Test Admin Mode', {
          description: 'Logged in as test administrator'
        });
      }

      if (user.role === 'Admin') {
        router.push('/admin');
      } else {
        router.push('/portal');
      }
    } catch (err) {
      setError('Invalid email or password');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const user = await signUp(email, password);
      toast.success('Account created successfully');
      router.push('/portal');
    } catch (err) {
      setError('Failed to create account');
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

      {/* Left side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12 relative z-10 overflow-auto">
        <div className="w-full max-w-md animate-[fadeInUp_0.7s_ease-out]">
          {/* Welcome Header */}
          <div className="mb-6">
            <h1 className="text-5xl font-bricolage font-black text-foreground mb-2 tracking-tight">
              Welcome
            </h1>
            <p className="text-muted-foreground">
              We are glad to see you back with us
            </p>
          </div>

          {/* Login Form */}
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-5 p-1 bg-muted/30 rounded-full h-11">
              <TabsTrigger 
                value="login" 
                className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300 font-semibold data-[state=active]:text-leafy-green"
              >
                Login
              </TabsTrigger>
              <TabsTrigger 
                value="register"
                className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300 font-semibold data-[state=active]:text-leafy-green"
              >
                Register
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="animate-[fadeIn_0.3s_ease-out]">
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="animate-[shake_0.3s_ease-in-out] rounded-xl">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {/* Username Input */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <User className="w-5 h-5" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Username"
                    required
                    className="pl-12 h-12 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                  />
                </div>

                {/* Password Input */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Lock className="w-5 h-5" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Password"
                    required
                    className="pl-12 h-12 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                  />
                </div>

                {/* Forgot Password Link */}
                <div className="text-right">
                  <Link 
                    href="/auth/reset-password" 
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-leafy-green hover:bg-leafy-green/90 text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      SIGNING IN...
                    </span>
                  ) : (
                    'NEXT'
                  )}
                </Button>

                {/* Divider */}
                <div className="relative my-5">
                  <Separator className="bg-leafy-green/20" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-lemonade px-4 text-sm text-muted-foreground font-medium">
                    <span className="font-bold text-foreground">Login</span> with Others
                  </span>
                </div>

                {/* Social Login Buttons */}
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full h-12 rounded-xl font-medium text-base border-2 border-leafy-green/20 hover:border-leafy-green/40 transition-all duration-300 hover:scale-[1.01] bg-white hover:bg-white/80"
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Login with <span className="font-bold ml-1">google</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleOutlookSignIn}
                    disabled={loading}
                    className="w-full h-12 rounded-xl font-medium text-base border-2 border-leafy-green/20 hover:border-leafy-green/40 transition-all duration-300 hover:scale-[1.01] bg-white hover:bg-white/80"
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="#0078D4">
                      <path d="M21.17 2.06H10.08V7.35l5.38 2.61v6.5l5.71-2.87V2.06zM10.08 21.94V9.97l-7.25-3.5v11.08l7.25 4.39zm0-14.59V2.06l-7.25 3.5 7.25 3.79zM2.83 7.97L2.83 18.03l7.25-5.03-7.25-5.03z"/>
                    </svg>
                    Login with <span className="font-bold ml-1">Outlook</span>
                  </Button>
                </div>

                {/* Test Credentials */}
                <div className="text-center text-xs text-muted-foreground pt-2">
                  Test admin access: admin / admin
                </div>
              </form>
            </TabsContent>

            <TabsContent value="register" className="animate-[fadeIn_0.3s_ease-out]">
              <form onSubmit={handleRegister} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="animate-[shake_0.3s_ease-in-out] rounded-xl">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {/* Email Input */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <User className="w-5 h-5" />
                  </div>
                  <Input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="Email"
                    required
                    className="pl-12 h-12 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                  />
                </div>

                {/* Password Input */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Lock className="w-5 h-5" />
                  </div>
                  <Input
                    id="reg-password"
                    name="password"
                    type="password"
                    placeholder="Password"
                    required
                    className="pl-12 h-12 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                  />
                </div>

                {/* Confirm Password Input */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Lock className="w-5 h-5" />
                  </div>
                  <Input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm Password"
                    required
                    className="pl-12 h-12 rounded-xl bg-white border-leafy-green/20 transition-all duration-300 focus:ring-2 focus:ring-leafy-green/20 focus:scale-[1.01] text-base"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-leafy-green hover:bg-leafy-green/90 text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      CREATING...
                    </span>
                  ) : (
                    'CREATE ACCOUNT'
                  )}
                </Button>

                {/* Divider */}
                <div className="relative my-5">
                  <Separator className="bg-leafy-green/20" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-lemonade px-4 text-sm text-muted-foreground font-medium">
                    <span className="font-bold text-foreground">Register</span> with Others
                  </span>
                </div>

                {/* Social Login Buttons */}
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full h-12 rounded-xl font-medium text-base border-2 border-leafy-green/20 hover:border-leafy-green/40 transition-all duration-300 hover:scale-[1.01] bg-white hover:bg-white/80"
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Register with <span className="font-bold ml-1">google</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleOutlookSignIn}
                    disabled={loading}
                    className="w-full h-12 rounded-xl font-medium text-base border-2 border-leafy-green/20 hover:border-leafy-green/40 transition-all duration-300 hover:scale-[1.01] bg-white hover:bg-white/80"
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="#0078D4">
                      <path d="M21.17 2.06H10.08V7.35l5.38 2.61v6.5l5.71-2.87V2.06zM10.08 21.94V9.97l-7.25-3.5v11.08l7.25 4.39zm0-14.59V2.06l-7.25 3.5 7.25 3.79zM2.83 7.97L2.83 18.03l7.25-5.03-7.25-5.03z"/>
                    </svg>
                    Register with <span className="font-bold ml-1">Outlook</span>
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>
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
