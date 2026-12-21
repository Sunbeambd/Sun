import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react';
import type { CMSData } from '../types/cms.ts';
import { MediaImage } from './MediaImage.tsx';
import { InquiryForm } from './InquiryForm.tsx';
import { cleanWhatsappUrl } from '../lib/cmsClient.ts';
import { IMG_SERVICE_ENGINEER } from '../data/seedData.ts';

interface HomePageProps {
  cms: CMSData;
  navigate: (path: string) => void;
}

export function HomePage({ cms, navigate }: HomePageProps) {
  const activeBanners = [...cms.banners]
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  const currentBanner = activeBanners[slideIdx] || activeBanners[0];

  const topCategories = cms.categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.order - b.order);

  const featuredProducts = cms.products
    .filter((p) => p.status === 'published' && p.featured)
    .slice(0, 6);

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const getCategoryName = (id: string) =>
    cms.categories.find((c) => c.id === id)?.name || 'Medical Equipment';

  const getFallbackVariant = (categoryId: string) => {
    if (categoryId.includes('lab')) return 'lab';
    if (categoryId.includes('cssd')) return 'sterile';
    if (categoryId.includes('imaging')) return 'imaging';
    return 'monitor';
  };

  return (
    <main>
      {/* 1. Full-Width Medical Technology Hero Slider */}
      {currentBanner && (
        <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
          <div className="relative h-[520px] sm:h-[580px] lg:h-[620px] w-full">
            <MediaImage
              key={currentBanner.id}
              src={currentBanner.imageUrl}
              alt={currentBanner.title}
              className="w-full h-full object-cover object-center transition-opacity duration-500"
              fallbackLabel={currentBanner.title}
              fallbackVariant="imaging"
            />
            {/* Measured contrast scrim for guaranteed WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#071529]/90 via-[#0B1F3A]/68 to-[#0B1F3A]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071529]/70 via-transparent to-transparent" />

            <div className="absolute inset-0 max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col justify-center">
              <div className="max-w-2xl">
                <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-white">
                  {currentBanner.title}
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                  {currentBanner.subtitle}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={currentBanner.ctaHref}
                    onClick={(e) => go(e, currentBanner.ctaHref)}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0D5CB6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#094A94] transition-colors whitespace-nowrap"
                  >
                    <span>{currentBanner.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  {currentBanner.secondaryCtaLabel && currentBanner.secondaryCtaHref && (
                    <a
                      href={currentBanner.secondaryCtaHref}
                      onClick={(e) => go(e, currentBanner.secondaryCtaHref!)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/35 bg-white/10 backdrop-blur-sm px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
                    >
                      {currentBanner.secondaryCtaLabel}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {activeBanners.length > 1 && (
              <div className="absolute bottom-6 left-0 right-0 max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
                  {activeBanners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      role="tab"
                      aria-selected={i === slideIdx}
                      aria-label={`Slide ${i + 1}: ${b.title}`}
                      onClick={() => setSlideIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === slideIdx ? 'w-10 bg-white' : 'w-5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
                    }
                    className="w-10 h-10 rounded-md border border-white/25 bg-[#071529]/50 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % activeBanners.length)}
                    className="w-10 h-10 rounded-md border border-white/25 bg-[#071529]/50 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. Company Introduction */}
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#0D5CB6] mb-3">About Our Company</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-tight max-w-2xl">
              Dependable medical technology supply and lifecycle engineering across Bangladesh
            </h2>
            <p className="mt-5 pt-0 pl-0 rounded-none border-0 border-solid text-justify text-base text-slate-600 leading-relaxed max-w-[65ch] whitespace-pre-line">
              {cms.settings.aboutSummary}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/about"
                onClick={(e) => go(e, '/about')}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
              >
                Learn About Us
              </a>
              <a
                href="/contact"
                onClick={(e) => go(e, '/contact')}
                className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
              >
                Contact Our Team
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <MediaImage
                src={IMG_SERVICE_ENGINEER}
                alt="Biomedical engineer inspecting diagnostic imaging console"
                className="w-full h-full object-cover"
                fallbackLabel="Biomedical Engineering Team"
                fallbackVariant="imaging"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Product Categories */}
      <section className="py-20 bg-[#F6F8FB]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Product Categories</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                Comprehensive Hospital Equipment Divisions
              </h2>
            </div>
            <a
              href="/products"
              onClick={(e) => go(e, '/products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94] whitespace-nowrap"
            >
              Browse full catalog
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topCategories.map((cat) => {
              const subs = cms.categories.filter((c) => c.parentId === cat.id);
              return (
                <a
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  onClick={(e) => go(e, `/categories/${cat.slug}`)}
                  className="group bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0D5CB6]/40"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                    <MediaImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                        cat.id === 'cat-lab' || cat.id === 'cat-ot' ? 'object-[center_42%]' : ''
                      }`}
                      fallbackLabel={cat.name}
                      fallbackVariant={getFallbackVariant(cat.id)}
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="text-xs text-slate-500 mb-1.5">
                      {cat.id === 'cat-imaging' ||
                      cat.id === 'cat-icu' ||
                      cat.id === 'cat-monitoring' ||
                      cat.id === 'cat-ot' ||
                      cat.id === 'cat-lab' ||
                      cat.id === 'cat-cssd'
                        ? 'IBA Dosimetry'
                        : `${subs.length} ${subs.length === 1 ? 'subcategory' : 'subcategories'}`}
                    </div>
                    <h3 className="text-lg font-semibold text-[#0B1F3A] group-hover:text-[#0D5CB6] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                      {cat.description}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-100 inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6]">
                      <span>Explore Division</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Our Products</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                Featured Medical Equipment
              </h2>
            </div>
            <a
              href="/products"
              onClick={(e) => go(e, '/products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94] whitespace-nowrap"
            >
              View all products
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <article
                key={product.id}
                className="group bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0D5CB6]/40"
              >
                <a
                  href={`/products/${product.slug}`}
                  onClick={(e) => go(e, `/products/${product.slug}`)}
                  className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5FA] border-b border-slate-100 block"
                >
                  <MediaImage
                    src={product.mainImage}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={product.name}
                    fallbackVariant={getFallbackVariant(product.categoryId)}
                  />
                </a>
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs text-slate-500 mb-2">
                    <span>
                      {product.id === 'prod-mri-suite' ||
                      product.id === 'prod-hybrid-ot-system' ||
                      product.id === 'prod-icu-ventilator' ||
                      product.id === 'prod-hematology-analyzer'
                        ? 'Patient Immobilization Devices'
                        : getCategoryName(product.categoryId)}
                    </span>
                    {product.countryOfOrigin && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{product.countryOfOrigin}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A] leading-snug">
                    <a
                      href={`/products/${product.slug}`}
                      onClick={(e) => go(e, `/products/${product.slug}`)}
                      className="hover:text-[#0D5CB6] transition-colors"
                    >
                      {product.name}
                    </a>
                  </h3>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed line-clamp-3 flex-1">
                    {product.shortOverview}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <a
                      href={`/products/${product.slug}`}
                      onClick={(e) => go(e, `/products/${product.slug}`)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                    <a
                      href={`/products/${product.slug}#quote`}
                      onClick={(e) => go(e, `/products/${product.slug}`)}
                      className="text-xs font-medium text-slate-600 hover:text-[#0B1F3A] whitespace-nowrap"
                    >
                      Request Quotation
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Our Services & 6. Why Choose Us */}
      <section className="py-20 bg-[#F6F8FB] border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Our Services</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              Installation, calibration, training, and ongoing technical support
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {cms.services.map((svc, idx) => (
              <a
                key={svc.id}
                href={`/services/${svc.slug}`}
                onClick={(e) => go(e, `/services/${svc.slug}`)}
                className="group pt-5 border-t border-slate-300 flex flex-col hover:border-[#0D5CB6] transition-colors"
              >
                <span className="text-xs font-mono text-slate-400 tabular-nums mb-2">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h3 className="text-base font-semibold text-[#0B1F3A] group-hover:text-[#0D5CB6] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">{svc.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0D5CB6]">
                  View Service
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>

          {/* Why Choose Us strip */}
          <div className="mt-20 pt-14 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4">
                <p className="text-sm font-semibold text-[#146C43] mb-2">Why Choose Us</p>
                <h3 className="text-2xl font-bold text-[#0B1F3A] tracking-tight">
                  Built for institutional procurement and clinical reliability
                </h3>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  ['01. Verified OEM Sourcing', 'All equipment listings and technical datasheets map directly to authorized international manufacturers.'],
                  ['02. Turnkey Installation', 'From room readiness review and utility checklists to rigging, commissioning, and acceptance testing.'],
                  ['03. Local Biomedical Support', 'Dedicated engineers providing preventive maintenance, calibration checks, and responsive field support.'],
                  ['04. Transparent Documentation', 'Structured quotations, warranty administration, compliance files, and operator handover training.'],
                ].map(([title, desc]) => (
                  <div key={title}>
                    <h4 className="text-base font-semibold text-[#0B1F3A]">{title}</h4>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. International Brands & Partners */}
      <section className="py-20 bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Brands &amp; Partners</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                International Manufacturing Partner
              </h2>
            </div>
            <a
              href="/brands"
              onClick={(e) => go(e, '/brands')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94] whitespace-nowrap"
            >
              View all partners
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cms.brands.slice(0, 6).map((brand) => (
              <div
                key={brand.id}
                className="p-6 rounded-lg border border-slate-200 bg-white flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`flex items-center justify-between gap-4 mb-3 overflow-hidden ${
                      brand.id === 'brand-1' || brand.id === 'brand-2' || brand.id === 'brand-3' || brand.id === 'brand-4' || brand.id === 'brand-5' || brand.id === 'brand-6'
                        ? 'h-32'
                        : ''
                    }`}
                  >
                    {brand.logoUrl ? (
                      <img
                        src={brand.logoUrl}
                        alt={brand.name}
                        className={
                          brand.id === 'brand-2'
                            ? 'h-32 w-auto object-contain object-left -ml-12'
                            : brand.id === 'brand-3'
                              ? 'h-32 w-auto object-contain object-left'
                              : brand.id === 'brand-4'
                                ? 'h-32 w-auto object-contain object-left -ml-7'
                                : brand.id === 'brand-5'
                                  ? 'h-24 w-auto object-contain object-left'
                                  : brand.id === 'brand-6'
                                    ? 'h-24 w-auto object-contain object-left'
                                    : brand.id === 'brand-1'
                                      ? 'h-24 w-auto object-contain'
                                      : 'h-14 w-auto object-contain'
                        }
                      />
                    ) : (
                      <span className="text-base font-bold text-[#0B1F3A]">{brand.name}</span>
                    )}
                  </div>
                  <div
                    className={`text-slate-500 mb-3 ${
                      brand.id === 'brand-1' || brand.id === 'brand-2' || brand.id === 'brand-4' || brand.id === 'brand-5' || brand.id === 'brand-6'
                        ? 'text-[13px] leading-[19.5px] text-justify'
                        : brand.id === 'brand-3'
                          ? 'text-[13px] leading-relaxed text-justify'
                          : 'text-xs'
                    }`}
                  >
                    {[brand.country, brand.productCategories.join(', ')].filter(Boolean).join(' · ')}
                  </div>
                  {brand.description && (
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {brand.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Completed Projects & 9. Valued Clients */}
      <section className="py-20 bg-[#F6F8FB] border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Projects &amp; Installations</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                Completed Hospital Installations
              </h2>
            </div>
            <a
              href="/projects"
              onClick={(e) => go(e, '/projects')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
            >
              View all projects
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {cms.projects.slice(0, 4).map((prj) => (
              <article
                key={prj.id}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:h-full bg-slate-100">
                  <MediaImage
                    src={prj.images[0]}
                    alt={prj.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={prj.name}
                    fallbackVariant="imaging"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col">
                  <div className="text-xs text-slate-500 mb-1.5 tabular-nums">
                    {prj.location} · Completed {prj.completionDate}
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A] leading-snug">{prj.name}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3 flex-1">
                    {prj.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    Supplied: {prj.equipmentSupplied.join(', ')}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Valued Clients */}
          <div className="mt-20 pt-14 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-sm font-semibold text-[#0D5CB6] mb-1.5">Our Valued Clients</p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] tracking-tight">
                  Serving Healthcare Institutions Nationwide
                </h3>
              </div>
              <a
                href="/clients"
                onClick={(e) => go(e, '/clients')}
                className="text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
              >
                Client portfolio &rarr;
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cms.clients.slice(0, 6).map((client) => (
                <div key={client.id} className="bg-white border border-slate-200 rounded-lg px-5 py-4">
                  <div className="text-xs text-slate-500">
                    {client.sector} · {client.city}
                  </div>
                  <div className="text-sm font-semibold text-[#0B1F3A] mt-1">{client.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>



      {/* 11. Customer Inquiry & Direct Contact */}
      <section className="py-20 bg-[#F6F8FB] border-t border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#0D5CB6] mb-2">Customer Inquiry</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              Request a quotation or speak with our biomedical team
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Share your hospital equipment list, tender requirements, or preventive maintenance needs. Our specialists respond promptly with verified technical options and pricing.
            </p>
            <div className="mt-8 space-y-4 text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="w-4 h-4 text-[#0D5CB6]" />
                <span>{cms.settings.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <MessageSquare className="w-4 h-4 text-[#146C43]" />
                <a
                  href={cleanWhatsappUrl(cms.settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0D5CB6] font-medium"
                >
                  WhatsApp: {cms.settings.whatsapp}
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Mail className="w-4 h-4 text-[#0D5CB6]" />
                <a href={`mailto:${cms.settings.email}`} className="hover:text-[#0D5CB6]">
                  {cms.settings.email}
                </a>
              </div>
            </div>
            <p className="mt-6 text-xs text-slate-500">{cms.settings.businessHours}</p>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <InquiryForm type="quotation" submitLabel="Request a Quotation" />
          </div>
        </div>
      </section>
    </main>
  );
}
