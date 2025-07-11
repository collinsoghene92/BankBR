export function validateCPF(cpf: string): boolean {
  const cleanCPF = cpf.replace(/[^\d]/g, '');
  
  if (cleanCPF.length !== 11) return false;
  
  // Check if all digits are the same
  if (/^(\d)\1+$/.test(cleanCPF)) return false;
  
  // Validate first check digit
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== parseInt(cleanCPF[9])) return false;
  
  // Validate second check digit
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== parseInt(cleanCPF[10])) return false;
  
  return true;
}

export function formatCPF(cpf: string): string {
  const numbers = cpf.replace(/[^\d]/g, '');
  return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function validateBankAccount(account: string): boolean {
  return /^\d{5,8}-?\d{1}$/.test(account);
}

export function validateAgency(agency: string): boolean {
  return /^\d{4}$/.test(agency);
}

export function formatCurrency(value: string): string {
  const numbers = value.replace(/[^\d]/g, '');
  const formatted = (parseInt(numbers) / 100).toFixed(2);
  return formatted.replace('.', ',');
}

export function validatePIXKey(key: string, type: 'cpf' | 'email' | 'phone' | 'random'): boolean {
  switch (type) {
    case 'cpf':
      return validateCPF(key);
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key);
    case 'phone':
      return /^\(\d{2}\) \d{4,5}-\d{4}$/.test(key);
    case 'random':
      return /^[a-zA-Z0-9-]{32}$/.test(key);
    default:
      return false;
  }
}

export function formatPhone(phone: string): string {
  const numbers = phone.replace(/[^\d]/g, '');
  if (numbers.length === 10) {
    return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  } else if (numbers.length === 11) {
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  return phone;
}

export const brazilianBanks = [
  { code: '001', name: 'Banco do Brasil' },
  { code: '237', name: 'Bradesco' },
  { code: '104', name: 'Caixa Econômica Federal' },
  { code: '341', name: 'Itaú Unibanco' },
  { code: '033', name: 'Santander' },
  { code: '260', name: 'Nu Pagamentos' },
  { code: '077', name: 'Banco Inter' },
  { code: '290', name: 'Pagseguro' },
  { code: '323', name: 'Mercado Pago' },
  { code: '336', name: 'Banco C6' },
];
