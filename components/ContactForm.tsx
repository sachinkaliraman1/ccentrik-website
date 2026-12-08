"use client";
import { useState } from "react";

const types = ["Request for Services", "Raise a Ticket", "Alliance/Partnership", "Careers", "Others"];
const field = "mt-2 w-full rounded-xl border border-ink/15 bg-mist/30 px-4 py-3 text-sm font-normal outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nPhone: ${f.get("phone")}\nCountry: ${f.get("country")}\n\n${f.get("message")}`;
    window.location.href = `mailto:reachus@ccentrik.com?subject=${encodeURIComponent(String(f.get("type")))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }
  if (sent) return <div role="status" className="rounded-2xl bg-brand-soft p-8 text-center"><h3 className="text-2xl font-medium text-brand">Your enquiry is ready</h3><p className="mt-3 text-sm leading-6 text-copy">Complete sending in your email app. If it did not open, write to <a className="underline" href="mailto:reachus@ccentrik.com">reachus@ccentrik.com</a>.</p><button type="button" onClick={() => setSent(false)} className="button-secondary mt-6">Back to enquiry form</button></div>;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium sm:col-span-2">Enquiry type *<select name="type" required defaultValue="" className={field}><option value="" disabled>How can we help?</option>{types.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="text-sm font-medium">Full name *<input name="name" autoComplete="name" required className={field} /></label>
      <label className="text-sm font-medium">Email *<input name="email" type="email" autoComplete="email" required className={field} /></label>
      <label className="text-sm font-medium">Phone<input name="phone" type="tel" autoComplete="tel" className={field} /></label>
      <label className="text-sm font-medium">Country *<input name="country" autoComplete="country-name" required className={field} /></label>
      <label className="text-sm font-medium sm:col-span-2">Tell us about your project *<textarea name="message" required rows={5} placeholder="Your goals, current systems and what you need help with…" className={field} /></label>
      <label className="flex gap-2 text-xs text-copy sm:col-span-2"><input type="checkbox" required className="mt-0.5" />By submitting this form, you acknowledge that Ccentrik may use your personal information for marketing communications.</label>
      <div className="sm:col-span-2"><button className="button-primary">Prepare enquiry email</button><p className="mt-3 text-xs leading-5 text-copy">Opens your email app. Your enquiry is sent when you send the email.</p></div>
    </form>
  );
}
