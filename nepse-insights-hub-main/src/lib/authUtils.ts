// Authentication utility functions
export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (password.length < 8) errors.push("Minimum 8 characters required");
  if (!/[a-z]/.test(password)) errors.push("Add lowercase letters (a-z)");
  if (!/[A-Z]/.test(password)) errors.push("Add uppercase letters (A-Z)");
  if (!/\d/.test(password)) errors.push("Add numbers (0-9)");
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Add special character (!@#$%^&*)");
  }
  return { valid: errors.length === 0, errors };
};

export const calculatePasswordStrength = (password: string): number => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[!@#$%^&*]/.test(password)) strength++;
  return strength;
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const setupSessionTimeout = (
  callback: () => void,
  timeoutMinutes: number = 30
): (() => void) => {
  let timeout: NodeJS.Timeout;

  const resetTimeout = () => {
    clearTimeout(timeout);
    timeout = setTimeout(callback, timeoutMinutes * 60 * 1000);
  };

  const handleActivity = () => resetTimeout();

  window.addEventListener("mousemove", handleActivity);
  window.addEventListener("keypress", handleActivity);
  window.addEventListener("click", handleActivity);

  resetTimeout();

  return () => {
    window.removeEventListener("mousemove", handleActivity);
    window.removeEventListener("keypress", handleActivity);
    window.removeEventListener("click", handleActivity);
    clearTimeout(timeout);
  };
};
