/*
  bynourharidy — site settings
  Everything a non-developer may need to change lives here.
*/
window.SITE_CONFIG = {
  // WhatsApp number in international format, digits only (e.g. Egypt: "2010XXXXXXXX").
  // Leave empty and WhatsApp opens with the brief ready but no recipient selected.
  whatsapp: "201028004999",

  // Studio inbox for briefs sent by email. Leave empty to hide the email option.
  email: "",

  // Optional: a form backend that accepts JSON POSTs (Formspree, Basin, your own API...).
  // When set, the form sends briefs straight to it instead of opening WhatsApp or email.
  formEndpoint: "",

  // Budget choices shown in the contact form (the field is optional).
  budgets: ["Under $1,500", "$1,500 to $4,000", "$4,000 to $10,000", "$10,000+", "Not sure yet"],

  // Website types shown in the contact form.
  websiteTypes: ["Business website", "Online store", "Landing page", "Brand + website", "Redesign", "Something else"]
};
