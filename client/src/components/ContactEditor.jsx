export default function ContactEditor({ contact, onContactChange }) {
  return (
    <section className="contact-editor">
      <h2 style={{ marginTop: "2rem" }}>Contact details</h2>
      <p className="hint">Optional. Only filled details appear in the Contact section. Email and phone links open the viewer's own apps, no messages are sent by this site.</p>
      <label htmlFor="contact-email">Contact email</label>
      <input id="contact-email" type="email" maxLength={254} placeholder="you@example.com" value={contact.email || ""} onChange={e => onContactChange("email", e.target.value)} />
      <label htmlFor="contact-phone">Phone</label>
      <input id="contact-phone" type="tel" maxLength={40} placeholder="+20 ..." value={contact.phone || ""} onChange={e => onContactChange("phone", e.target.value)} />
      <label htmlFor="contact-location">Location</label>
      <input id="contact-location" maxLength={150} placeholder="City, country" value={contact.location || ""} onChange={e => onContactChange("location", e.target.value)} />
      <label htmlFor="contact-message">Short contact note</label>
      <textarea id="contact-message" rows={2} maxLength={500} placeholder="How would you like people to contact you?" value={contact.message || ""} onChange={e => onContactChange("message", e.target.value)} />
    </section>
  );
}
