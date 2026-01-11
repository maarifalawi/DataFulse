// passcode.ts - sistem passcode buat gantiin login
// pake bcrypt buat hash, nyimpen di localStorage biar persist

import bcrypt from 'bcryptjs';

const PASSCODE_KEY = 'dd_passcode_hash';
const ATTEMPT_KEY = 'dd_passcode_attempts';
const LOCKOUT_KEY = 'dd_passcode_lockout';
const SESSION_KEY = 'dd_session_active';

// cek apakah passcode udah pernah dibuat
export function isPasscodeSet(): boolean {
  return localStorage.getItem(PASSCODE_KEY) !== null;
}

// bikin passcode baru - hash pake bcrypt
export async function createPasscode(passcode: string): Promise<void> {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(passcode, salt);
  localStorage.setItem(PASSCODE_KEY, hash);
  resetAttempts();
}

// verifikasi passcode
export async function verifyPasscode(passcode: string): Promise<boolean> {
  const hash = localStorage.getItem(PASSCODE_KEY);
  if (!hash) return false;
  
  // cek lockout dulu
  if (isLockedOut()) {
    return false;
  }
  
  const isValid = await bcrypt.compare(passcode, hash);
  
  if (isValid) {
    resetAttempts();
    setSessionActive(true);
    return true;
  } else {
    incrementAttempts();
    return false;
  }
}

// ganti passcode - harus verifikasi yang lama dulu
export async function changePasscode(oldPasscode: string, newPasscode: string): Promise<boolean> {
  const isValid = await verifyPasscode(oldPasscode);
  if (!isValid) return false;
  
  await createPasscode(newPasscode);
  return true;
}

// hapus passcode (buat reset total)
export function clearPasscode(): void {
  localStorage.removeItem(PASSCODE_KEY);
  localStorage.removeItem(ATTEMPT_KEY);
  localStorage.removeItem(LOCKOUT_KEY);
  localStorage.removeItem(SESSION_KEY);
}

// session management
export function isSessionActive(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}

export function setSessionActive(active: boolean): void {
  if (active) {
    sessionStorage.setItem(SESSION_KEY, 'true');
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

export function logout(): void {
  setSessionActive(false);
}

// attempt tracking - buat cooldown kalo gagal berkali2
function getAttempts(): number {
  const attempts = localStorage.getItem(ATTEMPT_KEY);
  return attempts ? parseInt(attempts, 10) : 0;
}

function incrementAttempts(): void {
  const attempts = getAttempts() + 1;
  localStorage.setItem(ATTEMPT_KEY, attempts.toString());
  
  // kalo udah 5x gagal, lockout 5 detik
  if (attempts >= 5) {
    const lockoutUntil = Date.now() + 5000;
    localStorage.setItem(LOCKOUT_KEY, lockoutUntil.toString());
  }
}

function resetAttempts(): void {
  localStorage.removeItem(ATTEMPT_KEY);
  localStorage.removeItem(LOCKOUT_KEY);
}

export function isLockedOut(): boolean {
  const lockoutUntil = localStorage.getItem(LOCKOUT_KEY);
  if (!lockoutUntil) return false;
  
  const lockoutTime = parseInt(lockoutUntil, 10);
  if (Date.now() < lockoutTime) {
    return true;
  }
  
  // lockout udah expired, reset
  resetAttempts();
  return false;
}

export function getLockoutRemaining(): number {
  const lockoutUntil = localStorage.getItem(LOCKOUT_KEY);
  if (!lockoutUntil) return 0;
  
  const remaining = parseInt(lockoutUntil, 10) - Date.now();
  return Math.max(0, Math.ceil(remaining / 1000));
}

// cek apakah passcode gate aktif
export function isPasscodeGateEnabled(): boolean {
  const enabled = localStorage.getItem('dd_passcode_gate_enabled');
  return enabled !== 'false'; // default true
}

export function setPasscodeGateEnabled(enabled: boolean): void {
  localStorage.setItem('dd_passcode_gate_enabled', enabled.toString());
}
