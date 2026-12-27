import React, { useState } from 'react';
import { ASSETS, SHOP_INFO, SHOP_LINKS } from '../data/barbershop';
import {
  buildInquiryMailtoHref,
  validateInquiryForm,
  type InquiryFormData,
  type InquiryValidationErrors,
} from '../utils/services';
import { EditorialLink, RollingNumber } from './InteractivePrimitives';

const DIRECTORY_LINKS = [
  { label: 'Official Website', href: SHOP_LINKS.officialWebsite, external: true },
  { label: 'Buy an Official Gift Card', href: SHOP_LINKS.giftCard, external: true },
  { label: 'Book with Ameet', href: SHOP_LINKS.bookAmeet, external: true },
  { label: 'Book with Josh', href: SHOP_LINKS.bookJosh, external: true },
  { label: 'Instagram · @_steelbladebarbershop_', href: SHOP_LINKS.shopInstagram, external: true },
  { label: 'Ameet · @ameetthebarber', href: SHOP_LINKS.ameetInstagram, external: true },
  { label: 'Josh · @joshtherippper', href: SHOP_LINKS.joshInstagram, external: true },
  { label: `Yelp Reviews (${SHOP_INFO.yelpRating}★)`, href: SHOP_LINKS.yelp, external: true },
  { label: SHOP_INFO.address, href: SHOP_LINKS.maps, external: true },
  { label: SHOP_INFO.phoneDisplay, href: SHOP_LINKS.phoneHref, external: false },
  { label: SHOP_INFO.emailDisplay, href: SHOP_LINKS.emailHref, external: false },
];

export function ReviewsAndContactSection() {
  const [form, setForm] = useState<InquiryFormData>({
    name: '',
    email: '',
    preferredBarber: 'either',
    message: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [readyMailto, setReadyMailto] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setReadyMailto(null);
      return;
    }
    setReadyMailto(buildInquiryMailtoHref(form));
  };

  return (
    <section
      id="reviews"
      className="w-full border-b border-[#2A2D34] bg-[#121316]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {/* Verified Yelp Summary Card (strictly factual — zero fabricated quotes) */}
        <div className="bg-[#181A1E] border border-[#2A2D34] rounded-sm p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-[54ch]">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={ASSETS.logo}
                alt="Steel Blade Barbershop official logo"
                className="h-11 w-auto object-contain mix-blend-screen"
              />
              <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em]">
                Verified Social Proof
              </p>
            </div>
            <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2rem,3.6vw,3rem)] leading-[1.02]">
              Rated by Downtown Livermore clients.
            </h2>
            <p className="mt-4 text-[15px] text-[#B9B6AE] leading-relaxed">
              We don’t publish curated or fabricated testimonials here. Read real, unedited client feedback directly on our verified Yelp listing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-8 shrink-0">
            <div className="flex items-baseline gap-6 border-t lg:border-t-0 xl:border-l border-[#2A2D34] pt-6 sm:pt-0 xl:pl-8">
              <div>
                <p className="font-display font-bold text-5xl sm:text-6xl text-[#C89B54] leading-none">
                  <RollingNumber value={SHOP_INFO.yelpRating} decimals={1} suffix="★" />
                </p>
                <p className="text-xs text-[#938F87] mt-1.5">Average Yelp rating</p>
              </div>
              <div>
                <p className="font-display font-bold text-5xl sm:text-6xl text-[#F3F1EC] leading-none">
                  <RollingNumber value={SHOP_INFO.yelpReviewCount} suffix="+" />
                </p>
                <p className="text-xs text-[#938F87] mt-1.5">Verified reviews</p>
              </div>
            </div>

            <a
              href={SHOP_LINKS.yelp}
              target="_blank"
              rel="noopener noreferrer"
              className="group spring-press brass-surface inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0 min-h-[46px]"
            >
              <span>Read Verified Reviews on Yelp</span>
              <span
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                ↗
              </span>
            </a>
          </div>
        </div>

        {/* Directory + Transient Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Complete Clean Hyperlink Directory */}
          <div className="lg:col-span-6">
            <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-3">
              Direct Links
            </p>
            <h3 className="font-display font-bold text-3xl text-[#F3F1EC] mb-6">
              Official Shop Directory
            </h3>
            <div className="border-t border-[#2A2D34] divide-y divide-[#2A2D34]">
              {DIRECTORY_LINKS.map((item) => (
                <div key={item.label} className="py-3.5 flex items-center justify-between gap-4">
                  <EditorialLink
                    href={item.href}
                    external={item.external}
                    showArrow={item.external}
                    className="text-sm sm:text-[15px] text-[#F3F1EC] hover:text-[#C89B54]"
                  >
                    {item.label}
                  </EditorialLink>
                </div>
              ))}
            </div>
          </div>

          {/* Transient Client-Side Inquiry Form */}
          <div className="lg:col-span-6 bg-[#181A1E] border border-[#2A2D34] rounded-sm p-6 sm:p-8">
            <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-2">
              Quick Question
            </p>
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F3F1EC]">
              Send a Note to the Shop
            </h3>
            <p className="mt-2 text-xs text-[#938F87] leading-relaxed">
              No personal data is stored in a public database or sold. This form prepares a direct email draft on your device.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-medium text-[#D5D2CA] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      setReadyMailto(null);
                    }}
                    placeholder="Alex Rivera"
                    className="w-full rounded-sm bg-[#0F1012] border border-[#2A2D34] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#6D6A63] focus:border-[#C89B54] focus:outline-none transition-colors"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#E39A6C]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-medium text-[#D5D2CA] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      setReadyMailto(null);
                    }}
                    placeholder="alex@example.com"
                    className="w-full rounded-sm bg-[#0F1012] border border-[#2A2D34] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#6D6A63] focus:border-[#C89B54] focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#E39A6C]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-barber"
                  className="block text-xs font-medium text-[#D5D2CA] mb-1.5"
                >
                  Preferred Barber
                </label>
                <select
                  id="inquiry-barber"
                  value={form.preferredBarber}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      preferredBarber: e.target.value as InquiryFormData['preferredBarber'],
                    }));
                    setReadyMailto(null);
                  }}
                  className="w-full rounded-sm bg-[#0F1012] border border-[#2A2D34] px-3.5 py-2.5 text-sm text-[#F3F1EC] focus:border-[#C89B54] focus:outline-none transition-colors"
                >
                  <option value="either">Either Barber</option>
                  <option value="ameet">Ameet Singh</option>
                  <option value="josh">Josh Moore</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiry-message"
                  className="block text-xs font-medium text-[#D5D2CA] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="inquiry-message"
                  rows={3}
                  value={form.message}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    setReadyMailto(null);
                  }}
                  placeholder="Ask about hair texture consultations, group visits, or locating Suite B..."
                  className="w-full rounded-sm bg-[#0F1012] border border-[#2A2D34] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#6D6A63] focus:border-[#C89B54] focus:outline-none transition-colors resize-y"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#E39A6C]">{errors.message}</p>
                )}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="spring-press brass-surface rounded-sm px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap min-h-[42px]"
                >
                  Prepare Email Draft
                </button>
                {readyMailto && (
                  <a
                    href={readyMailto}
                    className="editorial-link editorial-link-underlined text-sm font-medium text-[#C89B54] hover:text-[#D8AE6A]"
                  >
                    <span>Open in Mail App</span>
                    <span className="link-arrow" aria-hidden="true">↗</span>
                  </a>
                )}
              </div>

              {readyMailto && (
                <p className="text-xs text-[#D5D2CA] bg-[#121316] border border-[#C89B54]/40 rounded-sm px-3.5 py-2.5">
                  Your message draft is ready locally and was not stored on any server. Click “Open in Mail App” to send it directly to {SHOP_INFO.emailDisplay}.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
