import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Mail,
  Menu,
  Phone,
  Search,
  Settings,
  X,
  ArrowRight,
} from 'lucide-react';
import type { CMSData } from '../types/cms.ts';

interface NavbarProps {
  cms: CMSData;
  currentPath: string;
  navigate: (path: string) => void;
}

export function Navbar({ cms, currentPath, navigate }: NavbarProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaSearch, setMegaSearch] = useState('');
  const megaRef = useRef<HTMLDivElement>(null);

  const visibleMenus = [...cms.menus]
    .filter((m) => m.visible)
    .sort((a, b) => a.order - b.order);

  const topCategories = cms.categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMegaOpen(false);
    setMobileOpen(false);
    navigate(href);
  };

  const handleMegaSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = megaSearch.trim();
    setMegaOpen(false);
    setMegaSearch('');
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const isActive = (href: string) => {
    if (href === '/') return currentPath === '/';
    if (href === '/products' && (currentPath.startsWith('/products') || currentPath.startsWith('/categories'))) {
      return true;
    }
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Non-sticky slim utility bar on desktop only so mobile sticky height remains minimal */}
      <div className="hidden lg:block bg-[#0B1F3A] text-slate-200 text-xs">
        <div className="max-w-[1400px] mx-auto px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <a
              href={`tel:${cms.settings.phone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#7DD3A8]" />
              <span>{cms.settings.phone}</span>
            </a>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <a
              href={`mailto:${cms.settings.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-[#7DD3A8]" />
              <span>{cms.settings.email}</span>
            </a>
          </div>
          <a
            href="/admin"
            onClick={(e) => handleLink(e, '/admin')}
            className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>CMS Admin</span>
          </a>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        ref={megaRef}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            aria-label={cms.settings.companyName}
            className="flex items-center shrink-0"
          >
            <img
              src={cms.settings.logoUrl || '/assets/aistudio/Sunbeam_Logo_eac4fcf8.png'}
              alt={cms.settings.companyName}
              className="h-12 sm:h-[52px] lg:h-14 w-auto object-contain block"
            />
          </a>

          {/* Primary 9-Item Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-5">
            {visibleMenus.map((item) => {
              const active = isActive(item.href);
              if (item.hasMegaMenu) {
                return (
                  <div key={item.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setMegaOpen((o) => !o)}
                      aria-expanded={megaOpen}
                      className={`inline-flex items-center gap-1 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                        active || megaOpen
                          ? 'text-[#0D5CB6] border-[#0D5CB6]'
                          : 'text-slate-700 border-transparent hover:text-[#0D5CB6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          megaOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                );
              }
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className={`py-2 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-[#0D5CB6] border-[#0D5CB6]'
                      : 'text-slate-700 border-transparent hover:text-[#0D5CB6]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Compact Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/contact"
              onClick={(e) => handleLink(e, '/contact')}
              className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0D5CB6] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#094A94] transition-colors whitespace-nowrap shrink-0"
            >
              Request Quote
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-[#0B1F3A] hover:bg-slate-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Full-Width Products Dropdown Mega Menu */}
        {megaOpen && (
          <div className="hidden xl:block absolute left-0 right-0 top-full bg-white border-b border-slate-200 shadow-lg">
            <div className="max-w-[1400px] mx-auto px-6 py-8">
              <div className="flex items-center justify-between gap-6 pb-6 mb-6 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-semibold text-[#0B1F3A]">Product Categories</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Browse all hospital equipment divisions, subcategories, and technical listings.
                  </p>
                </div>
                <form onSubmit={handleMegaSearch} className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={megaSearch}
                      onChange={(e) => setMegaSearch(e.target.value)}
                      placeholder="Search equipment..."
                      className="w-64 rounded-md border border-slate-300 pl-9 pr-3 py-1.5 text-sm focus:border-[#0D5CB6] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-md bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132D52] whitespace-nowrap"
                  >
                    Search
                  </button>
                  <a
                    href="/products"
                    onClick={(e) => handleLink(e, '/products')}
                    className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0D5CB6] hover:text-[#094A94] whitespace-nowrap"
                  >
                    View all products
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </form>
              </div>

              <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                {topCategories.map((cat) => {
                  const subs = cms.categories
                    .filter((s) => s.parentId === cat.id)
                    .sort((a, b) => a.order - b.order);
                  const count = cms.products.filter(
                    (p) => p.status === 'published' && p.categoryId === cat.id
                  ).length;
                  return (
                    <div key={cat.id} className="min-w-0">
                      <a
                        href={`/categories/${cat.slug}`}
                        onClick={(e) => handleLink(e, `/categories/${cat.slug}`)}
                        className="flex items-baseline justify-between gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#0D5CB6] transition-colors"
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="text-xs font-normal text-slate-400 tabular-nums shrink-0">
                          {count}
                        </span>
                      </a>
                      {subs.length > 0 && (
                        <ul className="mt-2 space-y-1.5">
                          {subs.map((sub) => (
                            <li key={sub.id}>
                              <a
                                href={`/categories/${sub.slug}`}
                                onClick={(e) => handleLink(e, `/categories/${sub.slug}`)}
                                className="text-[13px] text-slate-600 hover:text-[#0D5CB6] transition-colors"
                              >
                                {sub.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white max-h-[82vh] overflow-y-auto">
            <div className="px-4 py-4 space-y-1">
              {visibleMenus.map((item) => (
                <div key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLink(e, item.href)}
                    className={`block px-3 py-2.5 rounded-md text-sm font-medium ${
                      isActive(item.href)
                        ? 'bg-[#F2F7FD] text-[#0D5CB6]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </a>
                  {item.hasMegaMenu && (
                    <div className="pl-5 pr-2 pb-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {topCategories.map((cat) => (
                        <a
                          key={cat.id}
                          href={`/categories/${cat.slug}`}
                          onClick={(e) => handleLink(e, `/categories/${cat.slug}`)}
                          className="py-1.5 text-xs text-slate-600 hover:text-[#0D5CB6]"
                        >
                          {cat.name}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact')}
                  className="inline-flex items-center justify-center rounded-md bg-[#0D5CB6] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Request a Quotation
                </a>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin')}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#0B1F3A]"
                >
                  <Settings className="w-4 h-4" />
                  Open CMS Admin Dashboard
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
