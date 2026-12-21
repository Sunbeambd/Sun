import React from 'react';
import { Mail, MapPin, Phone, MessageSquare, ExternalLink } from 'lucide-react';
import type { CMSData } from '../types/cms.ts';
import { cleanWhatsappUrl, safeHref } from '../lib/cmsClient.ts';

interface FooterProps {
  cms: CMSData;
  navigate: (path: string) => void;
}

export function Footer({ cms, navigate }: FooterProps) {
  const { settings } = cms;
  const topCategories = cms.categories.filter((c) => !c.parentId).slice(0, 5);
  const topServices = cms.services.slice(0, 6);

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-[#132D52]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-10">
          {/* Brand & Short Profile */}
          <div className="xl:col-span-3 space-y-4">
            <a
              href="/"
              onClick={(e) => go(e, '/')}
              aria-label={settings.companyName}
              className="inline-flex items-center"
            >
              {settings.logoUrl ? (
                <span className="inline-flex items-center max-w-full rounded-md bg-white px-3 py-1.5">
                  <img
                    src={settings.logoUrl}
                    alt={settings.companyName}
                    className="h-10 w-auto max-w-full object-contain"
                  />
                </span>
              ) : (
                <span className="inline-flex items-center max-w-full rounded-md bg-white px-3 py-1.5">
                  <img
                    src="/assets/aistudio/Sunbeam_Logo_eac4fcf8.png"
                    alt={settings.companyName}
                    className="h-10 w-auto max-w-full object-contain"
                  />
                </span>
              )}
            </a>
            <p className="text-[15px] leading-[1.65] text-left w-[293.25px] max-w-full px-0 mx-0 mb-[16px] text-slate-300">
              {settings.shortProfile}
            </p>
          </div>

          {/* Quick Links */}
          <div className="xl:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['Products', '/products'],
                ['Brands & Partners', '/brands'],
                ['Our Clients', '/clients'],
                ['Projects', '/projects'],
                ['Contact Us', '/contact'],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => go(e, href)}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div className="xl:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Product Categories</h3>
            <ul className="space-y-2.5 text-sm">
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/categories/${cat.slug}`}
                    onClick={(e) => go(e, `/categories/${cat.slug}`)}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="xl:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Our Services</h3>
            <ul className="space-y-2.5 text-sm">
              {topServices.map((svc) => (
                <li key={svc.id}>
                  <a
                    href={`/services/${svc.slug}`}
                    onClick={(e) => go(e, `/services/${svc.slug}`)}
                    className="hover:text-white transition-colors"
                  >
                    {svc.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Compact Map */}
          <div className="xl:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white mb-4">Contact Information</h3>
            <div className="space-y-2.5 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7DD3A8] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#7DD3A8] shrink-0" />
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#7DD3A8] shrink-0" />
                <a
                  href={cleanWhatsappUrl(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {settings.whatsapp}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7DD3A8] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                  {settings.email}
                </a>
              </div>
            </div>

            {settings.googleMapsEmbedUrl && (
              <div className="pt-2">
                <div className="overflow-hidden rounded-md border border-slate-700 bg-slate-800 h-28">
                  <iframe
                    title={`${settings.companyName} Office Map`}
                    src={settings.googleMapsEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <a
                  href={safeHref(settings.googleMapsDirectionsUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>{settings.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/privacy" onClick={(e) => go(e, '/privacy')} className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a href="/terms" onClick={(e) => go(e, '/terms')} className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
