import React, { useMemo, useState } from 'react';
import { ChevronRight, Grid3X3, List, Search, X } from 'lucide-react';
import type { CMSData } from '../types/cms.ts';
import { MediaImage } from './MediaImage.tsx';

interface ProductsPageProps {
  cms: CMSData;
  categorySlug?: string;
  initialQuery?: string;
  navigate: (path: string) => void;
}

export function ProductsPage({ cms, categorySlug, initialQuery = '', navigate }: ProductsPageProps) {
  const [search, setSearch] = useState(initialQuery);
  const [manufacturerFilter, setManufacturerFilter] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const topCategories = cms.categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.order - b.order);

  const activeCategory = categorySlug
    ? cms.categories.find((c) => c.slug === categorySlug)
    : undefined;

  const publishedProducts = useMemo(
    () => cms.products.filter((p) => p.status === 'published'),
    [cms.products]
  );

  const manufacturers = useMemo(
    () => Array.from(new Set(publishedProducts.map((p) => p.manufacturer).filter(Boolean))).sort(),
    [publishedProducts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedProducts.filter((p) => {
      if (activeCategory) {
        if (activeCategory.parentId) {
          if (p.subcategoryId !== activeCategory.id) return false;
        } else {
          if (p.categoryId !== activeCategory.id) return false;
        }
      }
      if (manufacturerFilter && p.manufacturer !== manufacturerFilter) return false;
      if (onlyFeatured && !p.featured) return false;
      if (q) {
        const hay = `${p.name} ${p.shortOverview} ${p.manufacturer} ${p.countryOfOrigin}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedProducts, activeCategory, manufacturerFilter, onlyFeatured, search]);

  const getCategoryName = (id: string) =>
    cms.categories.find((c) => c.id === id)?.name || 'Equipment';

  const getFallbackVariant = (categoryId: string) => {
    if (categoryId.includes('lab')) return 'lab';
    if (categoryId.includes('cssd')) return 'sterile';
    if (categoryId.includes('imaging')) return 'imaging';
    return 'monitor';
  };

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <main className="bg-[#F6F8FB] min-h-[70vh]">
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200 py-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
            <a href="/" onClick={(e) => go(e, '/')} className="hover:text-[#0D5CB6]">
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a href="/products" onClick={(e) => go(e, '/products')} className="hover:text-[#0D5CB6]">
              Products
            </a>
            {activeCategory && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[#0B1F3A] font-medium">{activeCategory.name}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
            {activeCategory ? activeCategory.name : 'Medical Equipment Catalog'}
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-3xl">
            {activeCategory
              ? activeCategory.description
              : 'Browse our complete range of diagnostic imaging, critical care, patient monitoring, operating theater, laboratory, and sterilization systems.'}
          </p>
        </div>
      </section>

      {/* Catalog Layout */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-[#0B1F3A] mb-3">Categories</h2>
            <ul className="space-y-1">
              <li>
                <a
                  href="/products"
                  onClick={(e) => go(e, '/products')}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-md text-sm transition-colors ${
                    !activeCategory
                      ? 'bg-[#F2F7FD] text-[#0D5CB6] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>All Equipment</span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {publishedProducts.length}
                  </span>
                </a>
              </li>
              {topCategories.map((cat) => {
                const subs = cms.categories.filter((c) => c.parentId === cat.id);
                const count = publishedProducts.filter((p) => p.categoryId === cat.id).length;
                const isSelected = activeCategory?.id === cat.id;
                return (
                  <li key={cat.id} className="pt-1">
                    <a
                      href={`/categories/${cat.slug}`}
                      onClick={(e) => go(e, `/categories/${cat.slug}`)}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-md text-sm transition-colors ${
                        isSelected
                          ? 'bg-[#F2F7FD] text-[#0D5CB6] font-semibold'
                          : 'text-slate-800 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">{count}</span>
                    </a>
                    {subs.length > 0 && (
                      <ul className="pl-4 mt-0.5 space-y-0.5">
                        {subs.map((sub) => (
                          <li key={sub.id}>
                            <a
                              href={`/categories/${sub.slug}`}
                              onClick={(e) => go(e, `/categories/${sub.slug}`)}
                              className={`block px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                                activeCategory?.id === sub.id
                                  ? 'bg-[#F2F7FD] text-[#0D5CB6] font-medium'
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]'
                              }`}
                            >
                              {sub.name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0B1F3A]">Refine Results</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Manufacturer / Brand
              </label>
              <select
                value={manufacturerFilter}
                onChange={(e) => setManufacturerFilter(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0D5CB6] focus:outline-none"
              >
                <option value="">All Manufacturers</option>
                {manufacturers.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(e) => setOnlyFeatured(e.target.checked)}
                className="rounded border-slate-300 text-[#0D5CB6]"
              />
              Featured equipment only
            </label>
            {(search || manufacturerFilter || onlyFeatured || activeCategory) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setManufacturerFilter('');
                  setOnlyFeatured(false);
                  if (activeCategory) navigate('/products');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D5CB6] hover:text-[#094A94]"
              >
                <X className="w-3.5 h-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name, brand, or country..."
                className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#0D5CB6] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-slate-500 hover:text-[#0B1F3A]'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded ${
                    viewMode === 'list'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-slate-500 hover:text-[#0B1F3A]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
              <h3 className="text-lg font-semibold text-[#0B1F3A]">No matching equipment found</h3>
              <p className="text-sm text-slate-600 mt-2">
                Try adjusting your search keywords or category filters, or add new products via the CMS Admin Dashboard.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setManufacturerFilter('');
                  setOnlyFeatured(false);
                  navigate('/products');
                }}
                className="mt-5 inline-flex items-center rounded-md bg-[#0D5CB6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094A94]"
              >
                Show All Products
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-[#0D5CB6]/40 transition-colors"
                >
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(e) => go(e, `/products/${product.slug}`)}
                    className="aspect-[4/3] bg-[#F1F5FA] border-b border-slate-100 block overflow-hidden"
                  >
                    <MediaImage
                      src={product.mainImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={product.name}
                      fallbackVariant={getFallbackVariant(product.categoryId)}
                    />
                  </a>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="text-xs text-slate-500 mb-1.5">
                      {getCategoryName(product.categoryId)} · {product.countryOfOrigin}
                    </div>
                    <h3 className="text-base font-semibold text-[#0B1F3A] leading-snug">
                      <a
                        href={`/products/${product.slug}`}
                        onClick={(e) => go(e, `/products/${product.slug}`)}
                        className="hover:text-[#0D5CB6]"
                      >
                        {product.name}
                      </a>
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-3 flex-1">
                      {product.shortOverview}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <a
                        href={`/products/${product.slug}`}
                        onClick={(e) => go(e, `/products/${product.slug}`)}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#0D5CB6] hover:text-[#094A94]"
                      >
                        View Details
                        <ChevronRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((product) => (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(e) => go(e, `/products/${product.slug}`)}
                    className="sm:col-span-4 aspect-[4/3] sm:aspect-auto sm:h-full bg-[#F1F5FA] block"
                  >
                    <MediaImage
                      src={product.mainImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={product.name}
                      fallbackVariant={getFallbackVariant(product.categoryId)}
                    />
                  </a>
                  <div className="sm:col-span-8 p-6 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-slate-500 mb-1.5">
                        {getCategoryName(product.categoryId)} · {product.manufacturer} · {product.countryOfOrigin}
                      </div>
                      <h3 className="text-lg font-semibold text-[#0B1F3A]">
                        <a
                          href={`/products/${product.slug}`}
                          onClick={(e) => go(e, `/products/${product.slug}`)}
                          className="hover:text-[#0D5CB6]"
                        >
                          {product.name}
                        </a>
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {product.shortOverview}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-4">
                      <a
                        href={`/products/${product.slug}`}
                        onClick={(e) => go(e, `/products/${product.slug}`)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0D5CB6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#094A94]"
                      >
                        View Details
                      </a>
                      <a
                        href={`/products/${product.slug}`}
                        onClick={(e) => go(e, `/products/${product.slug}`)}
                        className="text-xs font-semibold text-[#0B1F3A] hover:text-[#0D5CB6]"
                      >
                        Request a Quotation
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
