export const inquiryTypes = {
  project: { es: 'Nuevo proyecto', en: 'New project' },
  maintenance: { es: 'Mantenimiento y soporte', en: 'Maintenance and support' },
  collaboration: {
    es: 'Oportunidad laboral o colaboración',
    en: 'Job opportunity or collaboration',
  },
  other: { es: 'Otra consulta', en: 'Other inquiry' },
};

export const limits = {
  name: 100,
  email: 254,
  phone: 80,
  message: 3000,
  minMessage: 15,
};
export const maxContactBodyBytes = 40000;

function isSingleLine(value, maxLength) {
  return value.length <= maxLength && !/[\r\n]/.test(value);
}

export function validateContact({
  name,
  surname,
  email,
  phone,
  type,
  message,
}) {
  const errors = [];
  if (!name || !isSingleLine(name, limits.name)) errors.push('name');
  if (!surname || !isSingleLine(surname, limits.name)) errors.push('surname');
  if (
    email.length > limits.email ||
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)
  )
    errors.push('email');
  if (!isSingleLine(phone, limits.phone)) errors.push('phone');
  if (type && !Object.hasOwn(inquiryTypes, type)) errors.push('type');
  if (message.length < limits.minMessage || message.length > limits.message)
    errors.push('message');
  return errors;
}

export function readContact(fields) {
  return {
    name: (fields.get('name') ?? '').trim(),
    surname: (fields.get('surname') ?? '').trim(),
    email: (fields.get('email') ?? '').trim(),
    phone: (fields.get('phone') ?? '').trim(),
    type: (fields.get('type') ?? '').trim(),
    message: (fields.get('message') ?? '').trim(),
  };
}
