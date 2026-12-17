const patterns = {
  name: /^.{2,80}$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^(?:03\d{2}-?\d{7}|\+923\d{9})$/,
  address: /^[\s\S]{8,200}$/
};
const clean = value => typeof value === 'string' ? value.trim() : '';
function contact(body) {
  const fields = Object.fromEntries(Object.keys(patterns).map(key => [key, clean(body?.[key])]));
  fields.email = fields.email.toLowerCase();
  const invalid = Object.keys(patterns).filter(key => !patterns[key].test(fields[key]));
  if (fields.email.length > 254) invalid.push('email');
  return { fields, invalid };
}
function passwordValid(password) {
  return typeof password === 'string' && password.length >= 8
    && Buffer.byteLength(password, 'utf8') <= 72;
}
module.exports = { patterns, clean, contact, passwordValid };
