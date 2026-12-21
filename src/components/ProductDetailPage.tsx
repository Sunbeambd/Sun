import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Download, FileText } from 'lucide-react';
import type { CMSData } from '../types/cms.ts';
import { MediaImage } from './MediaImage.tsx';
import { InquiryForm } from './InquiryForm.tsx';
import { safeHref } from '../lib/cmsClient.ts';

interface ProductDetailPageProps {
  cms: CMSData;
  slug: string;
  navigate: (path: string) => void;
}

export function ProductDetailPage({ cms, slug, navigate }: ProductDetailPageProps) {
  const product = cms.products.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    setActiveImage(product?.mainImage || product?.galleryImages[0] || '');
  }, [product?.id, product?.mainImage, product?.galleryImages]);

  if (!product) {
    return (
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-[#0B1F3A]">Product not found</h1>
        <p className="text-sm text-slate-600 mt-2">
          The requested equipment listing may have been removed or renamed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#0D5CB6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094A94]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </button>
      </main>
    );
  }

  const category = cms.categories.find((c) => c.id === product.categoryId);
  const subcategory = cms.categories.find((c) => c.id === product.subcategoryId);

  const gallery = Array.from(
    new Set([product.mainImage, ...product.galleryImages].filter(Boolean))
  );

  const related = cms.products
    .filter((p) => p.status === 'published' && p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const scrollToInquiry = () => {
    document.getElementById('product-inquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-[#F6F8FB]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3.5 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
          <a href="/" onClick={(e) => go(e, '/')} className="hover:text-[#0D5CB6]">
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a href="/products" onClick={(e) => go(e, '/products')} className="hover:text-[#0D5CB6]">
            Products
          </a>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={`/categories/${category.slug}`}
                onClick={(e) => go(e, `/categories/${category.slug}`)}
                className="hover:text-[#0D5CB6]"
              >
                {category.name}
              </a>
            </>
          )}
          {subcategory && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={`/categories/${subcategory.slug}`}
                onClick={(e) => go(e, `/categories/${subcategory.slug}`)}
                className="hover:text-[#0D5CB6]"
              >
                {subcategory.name}
              </a>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#0B1F3A] font-medium">{product.name}</span>
        </div>
      </div>

      {/* Main Product Hero Split */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-[#F1F5FA]">
            <MediaImage
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
              fallbackLabel={product.name}
              fallbackVariant={
                product.categoryId.includes('lab')
                  ? 'lab'
                  : product.categoryId.includes('cssd')
                    ? 'sterile'
                    : 'imaging'
              }
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`Preview image ${i + 1}`}
                  className={`w-24 h-18 rounded-md overflow-hidden border-2 transition-colors ${
                    activeImage === img
                      ? 'border-[#0D5CB6]'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <MediaImage src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Product Summary & Actions */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="text-xs text-slate-500 mb-3">
            <span>{category?.name || 'Medical Equipment'}</span>
            {subcategory && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{subcategory.name}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-tight">
            {product.name}
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">{product.shortOverview}</p>

          <dl className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Manufacturer / Brand</dt>
              <dd className="font-semibold text-[#0B1F3A] mt-0.5">{product.manufacturer}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Country of Origin</dt>
              <dd className="font-semibold text-[#0B1F3A] mt-0.5">{product.countryOfOrigin}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={scrollToInquiry}
              className="inline-flex items-center justify-center rounded-md bg-[#0D5CB6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#094A94] transition-colors whitespace-nowrap"
            >
              Request for Quotation
            </button>
            {product.brochureUrl ? (
              <a
                href={safeHref(product.brochureUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Download Brochure (PDF)
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs text-slate-500 px-2 py-2">
                <FileText className="w-4 h-4" />
                Brochure PDF available upon request
              </span>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <h2 className="text-sm font-semibold text-[#0B1F3A] mb-2">Detailed Description</h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {product.detailedDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Specifications, Features, Applications & Benefits */}
      <section className="border-t border-slate-200 bg-[#F6F8FB] py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-12">
          {/* Technical Specifications Table */}
          {product.specs.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200">
                <h2 className="text-xl font-bold text-[#0B1F3A]">Technical Specifications</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Specifications are maintained directly from authorized manufacturer documentation in the CMS Admin Dashboard.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    {product.specs.map((row, idx) => (
                      <tr key={`${row.label}-${idx}`} className="border-b last:border-b-0 border-slate-100">
                        <th className="text-left font-medium text-[#0B1F3A] bg-slate-50/70 px-6 py-3.5 w-1/3">
                          {row.label}
                        </th>
                        <td className="px-6 py-3.5 text-slate-700 tabular-nums">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Features / Applications / Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.features.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <h3 className="text-base font-semibold text-[#0B1F3A] mb-4">Key Features</h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  {product.features.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.applications.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <h3 className="text-base font-semibold text-[#0B1F3A] mb-4">Applications</h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  {product.applications.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#0D5CB6] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.benefits.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <h3 className="text-base font-semibold text-[#0B1F3A] mb-4">Benefits</h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  {product.benefits.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Inquiry Form */}
      <section id="product-inquiry" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-bold text-[#0B1F3A] tracking-tight">
              Inquire About This System
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Submit your institutional contact details to receive an official quotation, availability schedule, brochure PDF, or site-readiness checklist for <strong>{product.name}</strong>.
            </p>
          </div>
          <div className="lg:col-span-8 bg-[#F6F8FB] border border-slate-200 rounded-lg p-6 sm:p-8">
            <InquiryForm
              type="product"
              productId={product.id}
              productName={product.name}
              submitLabel="Send Product Inquiry"
            />
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-[#F6F8FB] py-16">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-[#0B1F3A] mb-8">Related Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <a
                  key={item.id}
                  href={`/products/${item.slug}`}
                  onClick={(e) => go(e, `/products/${item.slug}`)}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-[#0D5CB6]/40 transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#F1F5FA] border-b border-slate-100">
                    <MediaImage
                      src={item.mainImage}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={item.name}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs text-slate-500 mb-1">{item.manufacturer}</div>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">{item.name}</h3>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6]">
                      View Details
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
