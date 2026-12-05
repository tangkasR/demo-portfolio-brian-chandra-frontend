export function buildWhatsAppHref(
  phone?: string | null,
  prefillText?: string,
): string | null {
  if (!phone) {
    return null;
  }

  const digits = phone.replace(/\D+/g, '');
  if (!digits) {
    return null;
  }

  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  if (!prefillText) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(prefillText)}`;
}

export function formatDisplayPhone(phone?: string | null): string {
  if (!phone) {
    return '';
  }
  const digits = phone.replace(/\D+/g, '');
  if (!digits) {
    return phone;
  }
  return digits.startsWith('62') ? `+${digits}` : phone;
}

export function formatIndonesianDate(dateInput?: string | null): string | null {
  if (!dateInput) {
    return null;
  }
  const timestamp = Date.parse(dateInput);
  if (Number.isNaN(timestamp)) {
    return dateInput;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(timestamp));
}
