export function fillStep1Fields(fields) {
  // Use defaults if no args or empty object
  const defaults = { name: 'John Doe', email: 'john@example.com', phone: '+1 234 567 890' };
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');

  if (nameInput)
    nameInput.value = (fields && fields.name) !== undefined ? fields.name : defaults.name;
  if (emailInput)
    emailInput.value = (fields && fields.email) !== undefined ? fields.email : defaults.email;
  if (phoneInput)
    phoneInput.value = (fields && fields.phone) !== undefined ? fields.phone : defaults.phone;
}
