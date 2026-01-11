// PasscodeGate.tsx - layar passcode sebagai pengganti login
// ada mode buat passcode baru dan mode verifikasi

import React, { useState, useEffect, forwardRef } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  isPasscodeSet, 
  createPasscode, 
  verifyPasscode, 
  isSessionActive, 
  isLockedOut, 
  getLockoutRemaining,
  isPasscodeGateEnabled
} from '@/lib/passcode';
import { cn } from '@/lib/utils';

interface PasscodeGateProps {
  children: React.ReactNode;
}

export const PasscodeGate = forwardRef<unknown, PasscodeGateProps>(function PasscodeGate(
  { children },
  _ref
) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [passcodeExists, setPasscodeExists] = useState(false);
  const [gateEnabled, setGateEnabled] = useState(true);

  useEffect(() => {
    // cek status awal
    const gateOn = isPasscodeGateEnabled();
    const hasPasscode = isPasscodeSet();
    const sessionActive = isSessionActive();
    
    setGateEnabled(gateOn);
    setPasscodeExists(hasPasscode);
    
    // kalo gate off atau session aktif, langsung authenticated
    if (!gateOn || sessionActive) {
      setIsAuthenticated(true);
    }
    
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-primary/20" />
          <div className="mt-4 h-4 w-32 rounded bg-muted" />
        </div>
      </div>
    );
  }

  // kalo gate disabled atau udah authenticated, tampilin children
  if (!gateEnabled || isAuthenticated) {
    return <>{children}</>;
  }

  // kalo passcode belum ada, tampilin form bikin baru
  if (!passcodeExists) {
    return (
      <CreatePasscodeScreen 
        onSuccess={() => {
          setPasscodeExists(true);
          setIsAuthenticated(true);
        }} 
      />
    );
  }

  // form verifikasi passcode
  return (
    <VerifyPasscodeScreen 
      onSuccess={() => setIsAuthenticated(true)} 
    />
  );
});
PasscodeGate.displayName = 'PasscodeGate';

const CreatePasscodeScreen = forwardRef<HTMLDivElement, { onSuccess: () => void }>(
  function CreatePasscodeScreen({ onSuccess }, ref) {
    const [passcode, setPasscode] = useState('');
    const [confirmPasscode, setConfirmPasscode] = useState('');
    const [showPasscode, setShowPasscode] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (passcode.length < 4) {
        setError('Passcode minimal 4 karakter');
        return;
      }

      if (passcode !== confirmPasscode) {
        setError('Passcode tidak cocok');
        return;
      }

      setIsSubmitting(true);
      try {
        await createPasscode(passcode);
        onSuccess();
      } catch (err) {
        setError('Gagal membuat passcode');
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div ref={ref} className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Buat Passcode</h1>
            <p className="text-muted-foreground mt-2">
              Passcode digunakan untuk mengamankan data dashboard kamu
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Passcode Baru</label>
              <div className="relative">
                <Input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Masukkan passcode"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Konfirmasi Passcode</label>
              <Input
                type={showPasscode ? 'text' : 'password'}
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="Ulangi passcode"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : 'Buat Passcode'}
            </Button>
          </form>
        </div>
      </div>
    );
  }
);
CreatePasscodeScreen.displayName = 'CreatePasscodeScreen';

const VerifyPasscodeScreen = forwardRef<HTMLDivElement, { onSuccess: () => void }>(
  function VerifyPasscodeScreen({ onSuccess }, ref) {
    const [passcode, setPasscode] = useState('');
    const [showPasscode, setShowPasscode] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lockoutSeconds, setLockoutSeconds] = useState(0);

    useEffect(() => {
      // cek lockout status
      const checkLockout = () => {
        if (isLockedOut()) {
          setLockoutSeconds(getLockoutRemaining());
        }
      };
      checkLockout();

      // update countdown kalo ada lockout
      const interval = setInterval(() => {
        if (lockoutSeconds > 0) {
          setLockoutSeconds(prev => Math.max(0, prev - 1));
        }
      }, 1000);

      return () => clearInterval(interval);
    }, [lockoutSeconds]);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (lockoutSeconds > 0) {
        return;
      }

      if (!passcode) {
        setError('Masukkan passcode');
        return;
      }

      setIsSubmitting(true);
      try {
        const isValid = await verifyPasscode(passcode);
        if (isValid) {
          onSuccess();
        } else {
          if (isLockedOut()) {
            setLockoutSeconds(getLockoutRemaining());
            setError('Terlalu banyak percobaan. Coba lagi nanti.');
          } else {
            setError('Passcode salah. Coba lagi.');
          }
          setPasscode('');
        }
      } catch (err) {
        setError('Terjadi kesalahan');
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div ref={ref} className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Decision Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Masukkan passcode untuk melanjutkan
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Passcode"
                  className="pr-10 text-center text-lg tracking-widest"
                  disabled={lockoutSeconds > 0}
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            {lockoutSeconds > 0 && (
              <div className="text-center text-sm text-muted-foreground">
                Coba lagi dalam {lockoutSeconds} detik
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting || lockoutSeconds > 0}
            >
              {isSubmitting ? 'Memverifikasi...' : 'Masuk'}
            </Button>
          </form>
        </div>
      </div>
    );
  }
);
VerifyPasscodeScreen.displayName = 'VerifyPasscodeScreen';

