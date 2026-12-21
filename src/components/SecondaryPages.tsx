import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  X,
} from 'lucide-react';
import type { CMSData, ClientSector, ProjectItem } from '../types/cms.ts';
import { MediaImage } from './MediaImage.tsx';
import { InquiryForm } from './InquiryForm.tsx';
import { cleanWhatsappUrl, safeHref } from '../lib/cmsClient.ts';
import { IMG_SERVICE_ENGINEER } from '../data/seedData.ts';

function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-white border-b border-slate-200 py-14">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <p className="text-sm font-semibold text-[#0D5CB6] mb-2">{eyebrow}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight max-w-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-base text-slate-600 max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
    </section>
  );
}

/* ABOUT US */
export function AboutPage({ cms, navigate }: { cms: CMSData; navigate: (p: string) => void }) {
  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="About Us"
        title={cms.settings.companyName}
        subtitle={cms.settings.tagline}
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-2xl font-bold text-[#0B1F3A]">Company Overview</h2>
          <p className="text-base text-slate-600 leading-relaxed">{cms.settings.shortProfile}</p>
          <p className="text-base text-slate-600 leading-relaxed">{cms.settings.aboutSummary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-base font-semibold text-[#0B1F3A] mb-2">Our Mission</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{cms.settings.mission}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-base font-semibold text-[#0B1F3A] mb-2">Our Vision</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{cms.settings.vision}</p>
            </div>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="rounded-md bg-[#0D5CB6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#094A94]"
            >
              Contact Our Team
            </button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="h-full min-h-[320px] rounded-lg overflow-hidden border border-slate-200">
            <MediaImage
              src={IMG_SERVICE_ENGINEER}
              alt="Biomedical engineering operations"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

/* SERVICES LIST & DETAIL */
export function ServicesPage({
  cms,
  slug,
  navigate,
}: {
  cms: CMSData;
  slug?: string;
  navigate: (p: string) => void;
}) {
  const services = [...cms.services].sort((a, b) => a.order - b.order);
  const selected = slug ? services.find((s) => s.slug === slug) : undefined;

  if (slug && selected) {
    return (
      <main className="bg-[#F6F8FB]">
        <PageHeader eyebrow="Services" title={selected.title} subtitle={selected.summary} />
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-3">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <h2 className="text-xs font-semibold text-slate-500 px-3 py-2">All Services</h2>
              {services.map((s) => (
                <a
                  key={s.id}
                  href={`/services/${s.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/services/${s.slug}`);
                  }}
                  className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                    s.id === selected.id
                      ? 'bg-[#F2F7FD] text-[#0D5CB6] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {s.title}
                </a>
              ))}
            </div>
          </aside>
          <div className="lg:col-span-9 space-y-8">
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="aspect-[16/7] bg-slate-100 border-b border-slate-100">
                <MediaImage src={selected.imageUrl} alt={selected.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-8 space-y-6">
                <p className="text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {selected.description}
                </p>
                {selected.scopeItems.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1F3A] mb-3">Service Scope</h3>
                    <ul className="space-y-2.5 text-sm text-slate-600">
                      {selected.scopeItems.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#0B1F3A] mb-2">
                Request {selected.title}
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Provide your facility location and equipment details for scheduling or a service proposal.
              </p>
              <InquiryForm
                type="service"
                serviceName={selected.title}
                submitLabel="Submit Service Inquiry"
              />
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="Biomedical & Engineering Services"
        title="Complete Equipment Lifecycle Support"
        subtitle="From pre-installation room planning to scheduled preventive maintenance, calibration, and genuine spare parts supply across Bangladesh."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => (
          <article
            key={s.id}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-slate-100 border-b border-slate-100">
              <MediaImage src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h2 className="text-lg font-semibold text-[#0B1F3A]">{s.title}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">{s.summary}</p>
              <a
                href={`/services/${s.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/services/${s.slug}`);
                }}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
              >
                View Service Details
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

/* BRANDS & PARTNERS */
export function BrandsPage({ cms }: { cms: CMSData }) {
  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="Brands & International Partners"
        title="Global Medical Technology Manufacturers"
        subtitle="Manage official partner logos, country of origin, product divisions, descriptions, and website URLs directly in Admin > Brands & Partners."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cms.brands.map((brand) => (
          <article key={brand.id} className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
            <div className="h-14 flex items-center mb-4 pb-4 border-b border-slate-100">
              {brand.logoUrl ? (
                <img src={brand.logoUrl} alt={brand.name} className="max-h-12 w-auto object-contain" />
              ) : (
                <span className="text-lg font-bold text-[#0B1F3A]">{brand.name}</span>
              )}
            </div>
            <div className="text-xs text-slate-500 mb-2">
              {brand.country} · {brand.productCategories.join(', ')}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">{brand.description}</p>
            {brand.websiteUrl && (
              <a
                href={safeHref(brand.websiteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
              >
                <span>Official Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

/* OUR CLIENTS */
const SECTORS: Array<'All' | ClientSector> = [
  'All',
  'Hospital',
  'Medical College',
  'Diagnostic Center',
  'Government Healthcare',
  'Private Healthcare',
  'Research Institution',
];

export function ClientsPage({ cms }: { cms: CMSData }) {
  const [sector, setSector] = useState<'All' | ClientSector>('All');
  const filtered = sector === 'All' ? cms.clients : cms.clients.filter((c) => c.sector === sector);

  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="Our Clients"
        title="Healthcare Institutions Across Bangladesh"
        subtitle="Supporting hospitals, medical colleges, diagnostic centers, government institutions, private clinics, and research centers."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          {SECTORS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSector(s)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                sector === s
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((client) => (
            <article key={client.id} className="bg-white border border-slate-200 rounded-lg p-6">
              {client.logoUrl && (
                <img src={client.logoUrl} alt={client.name} className="h-10 w-auto object-contain mb-4" />
              )}
              <div className="text-xs text-slate-500 mb-1">
                {client.sector} · {client.city}
              </div>
              <h2 className="text-base font-semibold text-[#0B1F3A]">{client.name}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{client.projectInfo}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

/* PROJECTS & INSTALLATIONS */
export function ProjectsPage({ cms }: { cms: CMSData }) {
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="Projects & Installations"
        title="Completed Supply & Commissioning Portfolio"
        subtitle="Explore turnkey imaging suites, operating theaters, ICU expansions, and diagnostic deployments across Bangladesh."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        {cms.projects.map((prj) => (
          <article key={prj.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[16/9] bg-slate-100 border-b border-slate-100">
              <MediaImage src={prj.images[0]} alt={prj.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <div className="text-xs text-slate-500 tabular-nums mb-1.5">
                {prj.category} · {prj.location} · {prj.completionDate}
              </div>
              <h2 className="text-xl font-semibold text-[#0B1F3A]">{prj.name}</h2>
              <p className="text-xs text-slate-500 mt-1">Client: {prj.clientName}</p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">{prj.description}</p>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 truncate">
                  {prj.equipmentSupplied.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(prj)}
                  className="text-xs font-semibold text-[#0D5CB6] hover:text-[#094A94] whitespace-nowrap"
                >
                  View Project
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#071529]/70 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-[#0B1F3A]">{selected.name}</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selected.images.map((img, i) => (
                  <div key={i} className="aspect-[4/3] rounded overflow-hidden border border-slate-200">
                    <MediaImage src={img} alt={`${selected.name} photo ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-xs text-slate-500">Client</dt><dd className="font-medium text-[#0B1F3A]">{selected.clientName}</dd></div>
                <div><dt className="text-xs text-slate-500">Location</dt><dd className="font-medium text-[#0B1F3A]">{selected.location}</dd></div>
                <div><dt className="text-xs text-slate-500">Category</dt><dd className="font-medium text-[#0B1F3A]">{selected.category}</dd></div>
                <div><dt className="text-xs text-slate-500">Completed</dt><dd className="font-medium text-[#0B1F3A] tabular-nums">{selected.completionDate}</dd></div>
              </dl>
              <p className="text-sm text-slate-600 leading-relaxed">{selected.description}</p>
              <div>
                <h4 className="text-sm font-semibold text-[#0B1F3A] mb-2">Equipment Supplied</h4>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {selected.equipmentSupplied.map((eq, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#146C43]" />
                      <span>{eq}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* NEWS & UPDATES */
export function NewsPage({
  cms,
  slug,
  navigate,
}: {
  cms: CMSData;
  slug?: string;
  navigate: (p: string) => void;
}) {
  const post = slug ? cms.news.find((n) => n.slug === slug) : undefined;

  if (slug && post) {
    return (
      <main className="bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="inline-flex items-center gap-1.5 text-sm text-[#0D5CB6] font-medium mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to News &amp; Updates
          </button>
          <div className="text-xs text-slate-500 tabular-nums mb-2">
            {post.category} · {post.publishDate}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-tight">
            {post.title}
          </h1>
          <div className="mt-8 aspect-[16/9] rounded-lg overflow-hidden border border-slate-200">
            <MediaImage src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
          </div>
          <div className="mt-8 space-y-4 text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="News & Updates"
        title="Healthcare Insights & Company Announcements"
        subtitle="Technical guides, biomedical maintenance tips, and installation updates."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-7">
        {cms.news.map((n) => (
          <article key={n.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-slate-100 border-b border-slate-100">
              <MediaImage src={n.imageUrl} alt={n.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <div className="text-xs text-slate-500 tabular-nums mb-2">
                {n.category} · {n.publishDate}
              </div>
              <h2 className="text-lg font-semibold text-[#0B1F3A] leading-snug">{n.title}</h2>
              <p className="text-sm text-slate-600 mt-2 flex-1 leading-relaxed">{n.excerpt}</p>
              <a
                href={`/news/${n.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/news/${n.slug}`);
                }}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6]"
              >
                Read Article
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

/* CONTACT US */
export function ContactPage({ cms }: { cms: CMSData }) {
  const s = cms.settings;
  return (
    <main className="bg-[#F6F8FB]">
      <PageHeader
        eyebrow="Contact Us"
        title="Get in Touch With Our Team"
        subtitle="Request quotations, technical documentation, installation planning, or biomedical service dispatches across Bangladesh."
      />
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#0B1F3A]">{s.companyName}</h2>
              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0D5CB6] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Office Address</div>
                    <p className="text-slate-600 mt-0.5">{s.address}</p>
                    <a
                      href={safeHref(s.googleMapsDirectionsUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D5CB6] mt-1.5"
                    >
                      Get Directions on Google Maps
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0D5CB6] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Telephone</div>
                    <p className="text-slate-600 mt-0.5">{s.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#146C43] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Mobile / WhatsApp</div>
                    <a
                      href={cleanWhatsappUrl(s.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#146C43] font-medium hover:underline mt-0.5 inline-block"
                    >
                      {s.whatsapp} — Open WhatsApp Chat
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0D5CB6] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Official Email</div>
                    <a href={`mailto:${s.email}`} className="text-[#0D5CB6] hover:underline mt-0.5 inline-block">
                      {s.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0D5CB6] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Business Hours</div>
                    <p className="text-slate-600 mt-0.5">{s.businessHours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0B1F3A] mb-2">Send a Message or Quotation Request</h2>
            <p className="text-sm text-slate-600 mb-6">
              All inquiries are recorded immediately and routed to our sales &amp; biomedical engineering team.
            </p>
            <InquiryForm type="general" submitLabel="Send Inquiry" />
          </div>
        </div>

        {/* Google Map Embed */}
        {s.googleMapsEmbedUrl && (
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="h-[380px] w-full bg-slate-100">
              <iframe
                title={`${s.companyName} Office Location`}
                src={s.googleMapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

/* LEGAL PAGES */
export function LegalPage({
  title,
  content,
  companyName,
}: {
  title: string;
  content: string;
  companyName: string;
}) {
  return (
    <main className="bg-[#F6F8FB] min-h-[60vh]">
      <PageHeader eyebrow={companyName} title={title} />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {content}
        </div>
      </section>
    </main>
  );
}
