/* Contact UI consumes Brayan's MolinexLandingApi; it does not implement HTTP. */
(function (root) {
  const messages = {
  "en": {
    "intro": "Tell us about your mill and the challenges you want to solve.",
    "labels": [
      "Full name",
      "Work email",
      "Company or mill",
      "What would you like to improve?"
    ],
    "help": "All fields are required. Include up to 2,000 characters in your message.",
    "idle": "Your inquiry is only confirmed after the server accepts it.",
    "invalid": "Check the required fields, email and character limits.",
    "sending": "Sending inquiry…",
    "sent": "Thank you. Molinex confirmed and stored your inquiry.",
    "rejected": "Your inquiry was not accepted. Review the fields and try again; your entries are preserved.",
    "error": "We could not confirm receipt. Your entries are preserved. Check your connection before trying again.",
    "unavailable": "Contact is temporarily unavailable. Your entries are preserved; please try again later.",
    "submit": "Request information",
    "validation": "Enter a value within the indicated character limit.",
    "privacy": "When contact is available, submitting sends your name, email, company and message to Molinex to answer your inquiry. If delivery cannot be confirmed, your entries stay in this form. Molinex is an academic project; do not include sensitive information."
  },
  "es": {
    "intro": "Cuéntanos sobre tu molino y los desafíos que quieres resolver.",
    "labels": [
      "Nombre completo",
      "Correo laboral",
      "Empresa o molino",
      "¿Qué te gustaría mejorar?"
    ],
    "help": "Todos los campos son obligatorios. El mensaje admite hasta 2.000 caracteres.",
    "idle": "Tu consulta solo se confirma cuando el servidor la acepta.",
    "invalid": "Revisa los campos obligatorios, el correo y los límites de caracteres.",
    "sending": "Enviando consulta…",
    "sent": "Gracias. Molinex confirmó y guardó tu consulta.",
    "rejected": "Tu consulta no fue aceptada. Revisa los campos y vuelve a intentarlo; conservamos tus datos.",
    "error": "No pudimos confirmar la recepción. Conservamos tus datos. Revisa la conexión antes de volver a enviar.",
    "unavailable": "El contacto no está disponible temporalmente. Conservamos tus datos; vuelve a intentarlo más tarde.",
    "submit": "Solicitar información",
    "validation": "Ingresa un valor dentro del límite de caracteres indicado.",
    "privacy": "Cuando el contacto está disponible, al enviar se comparten tu nombre, correo, empresa y mensaje con Molinex para responder tu consulta. Si no se confirma la recepción, los datos permanecen en este formulario. Molinex es un proyecto académico; no incluyas información sensible."
  }
};
  function init({ form, status, submitInquiry, getCopy = language => messages[language] }) {
    const fields = ['name', 'email', 'company-name', 'message'].map(name => form.elements.namedItem(name));
    let language = 'en';
    let state = 'idle';
    const button = form.querySelector('button[type="submit"]');
    const owner = form.ownerDocument;
    function copy() { return getCopy(language) || messages[language]; }
    function render() {
      const t = copy();
      fields.forEach((field, i) => { owner.querySelector('label[for="' + field.id + '"]').textContent = t.labels[i]; });
      owner.querySelector('#contact-help').textContent = t.help;
      owner.querySelector('#contact .cta-grid > div > p:not(.eyebrow)').textContent = t.intro;
      owner.querySelector('#privacy p').textContent = t.privacy;
      button.textContent = state === 'sending' ? t.sending : t.submit;
      status.textContent = t[state];
      status.dataset.state = state;
    }
    function validate() {
      for (const field of fields) {
        const value = field.value.trim();
        field.setCustomValidity(!value || value.length > field.maxLength ? copy().validation : '');
        field.setAttribute('aria-invalid', String(!field.checkValidity()));
      }
      return form.checkValidity();
    }
    fields.forEach(field => field.addEventListener('input', () => {
      field.setCustomValidity('');
      field.removeAttribute('aria-invalid');
    }));
    async function submit(event) {
      event.preventDefault();
      if (state === 'sending') return;
      if (!validate()) { state = 'invalid'; render(); form.reportValidity(); return; }
      const [fullName, email, companyName, message] = fields.map(field => field.value.trim());
      state = 'sending';
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      fields.forEach(field => { field.readOnly = true; });
      render();
      try {
        const confirmation = await submitInquiry({ fullName, email, companyName, phoneNumber: null, message }, language);
        if (!Number.isSafeInteger(confirmation?.id) || confirmation.id <= 0) {
          throw new Error('Inquiry not confirmed');
        }
        state = 'sent';
        form.reset();
      } catch (error) {
        state = error?.code === 'CONTACT_UNAVAILABLE' ? 'unavailable'
          : (error?.status === 400 || error?.statusCode === 400) ? 'rejected' : 'error';
      } finally {
        button.disabled = false;
        form.setAttribute('aria-busy', 'false');
        fields.forEach(field => { field.readOnly = false; });
        render();
      }
    }
    form.addEventListener('submit', submit);
    return { submit, setLanguage(value) {
      language = value === 'es' ? 'es' : 'en';
      // Refresh existing custom validity messages after a language change.
      fields.forEach(field => { if (field.validity.customError) field.setCustomValidity(copy().validation); });
      render();
    } };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { init };
  else root.MolinexContact = { init };
})(globalThis);
