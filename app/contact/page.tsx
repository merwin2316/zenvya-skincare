import {ContactForm} from '@/components/zenvya/contact';

export const metadata = {title: 'Contact'};

export default function Page() {
  return (
    <main className="wrap secondary-page page-reveal">
      <div className="contact-grid">
        <div className="contact-intro">
          <span className="eyebrow">LET’S CONNECT</span>
          <h1>
            A little
            <br />
            <em>conversation.</em>
          </h1>
          <p>
            Questions about the upcoming collection, future rituals, or ZENVYA?
            This space is being prepared for customer care.
          </p>
          <p>
            Official support email, phone number, business address, and hours
            will be published before launch.
          </p>
          <p className="draft-note">
            Demonstration contact form · Messages entered here are not sent or
            saved.
          </p>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}
