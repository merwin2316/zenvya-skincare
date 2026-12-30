'use client';
import {useState} from 'react';

export function ContactForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="contact-form glass-plum"
      onSubmit={e => {
        e.preventDefault();
        setSent(true);
        e.currentTarget.reset();
      }}
    >
      <label>
        Your name
        <input
          name="name"
          autoComplete="name"
          placeholder="Your name"
          required
          maxLength={100}
        />
      </label>
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </label>
      <label>
        Your message
        <textarea
          name="message"
          placeholder="What would you like to share?"
          required
          maxLength={3000}
        />
      </label>
      <button className="btn" type="submit">
        Preview message
      </button>
      <p className="contact-form-status" role="status">
        {sent
          ? 'Message preview complete. Nothing has been sent or saved.'
          : 'Preview form only · Messages are not transmitted or stored.'}
      </p>
    </form>
  );
}
