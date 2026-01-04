export const validators = {
  email: (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return 'E-mail inválido';
    }
  },

  phone: (value: string) => {
    const phoneRegex = /^\(\d{2}\) \d{5}-\d{4}$/;
    if (!phoneRegex.test(value)) {
      return 'Telefone inválido (use o formato: (99) 99999-9999)';
    }
  },

  required: (value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'Este campo é obrigatório';
    }
  },

  minLength: (min: number) => (value: string) => {
    if (value.length < min) {
      return `Mínimo de ${min} caracteres`;
    }
  },

  maxLength: (max: number) => (value: string) => {
    if (value.length > max) {
      return `Máximo de ${max} caracteres`;
    }
  },

  numeric: (value: string) => {
    if (!/^\d+$/.test(value)) {
      return 'Apenas números são permitidos';
    }
  },
};