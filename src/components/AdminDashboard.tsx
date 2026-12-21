import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Building2,
  Download,
  ExternalLink,
  FolderTree,
  FolderKanban,
  Image,
  Inbox,
  LayoutDashboard,
  Menu,
  Newspaper,
  Package,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import type {
  BrandPartner,
  CMSData,
  ClientItem,
  ClientSector,
  HeroBanner,
  InquiryItem,
  MenuItem,
  NewsPost,
  Product,
  ProductCategory,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../types/cms.ts';
import {
  createItem,
  deleteInquiry,
  deleteItem,
  importBackupJson,
  replaceCollection,
  resetCMSData,
  slugify,
  updateInquiryStatus,
  updateItem,
  updateSettings,
} from '../lib/cmsClient.ts';
import { AdminImageInput } from './AdminImageInput.tsx';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'banners'
  | 'services'
  | 'brands'
  | 'clients'
  | 'projects'
  | 'news'
  | 'inquiries'
  | 'menus'
  | 'settings'
  | 'export';

interface AdminDashboardProps {
  cms: CMSData;
  onCmsChange: (next: CMSData) => void;
  navigate: (path: string) => void;
}

const inputCls =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D5CB6] focus:outline-none';
const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-md bg-[#0D5CB6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#094A94] disabled:opacity-60 whitespace-nowrap';
const btnGhost =
  'inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap';

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

export function AdminDashboard({ cms, onCmsChange, navigate }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Editors state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editingBrand, setEditingBrand] = useState<BrandPartner | null>(null);
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [editingNews, setEditingNews] = useState<NewsPost | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(cms.settings);
  const [menuDraft, setMenuDraft] = useState<MenuItem[]>(cms.menus);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryItem['status']>('all');

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'banners', label: 'Homepage Banners', icon: Image },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'brands', label: 'Brands & Partners', icon: Award },
    { id: 'clients', label: 'Our Clients', icon: Building2 },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'news', label: 'News & Updates', icon: Newspaper },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
    { id: 'menus', label: 'Menus', icon: Menu },
    { id: 'settings', label: 'Contact, Footer & SEO', icon: Settings },
    { id: 'export', label: 'WordPress & cPanel', icon: Download },
  ];

  const handleSaveProduct = async (p: Product) => {
    const cleanSlug = p.slug.trim() || slugify(p.name);
    const payload = { ...p, slug: cleanSlug };
    const isExisting = cms.products.some((x) => x.id === p.id);
    const res = isExisting
      ? await updateItem<Product>('products', p.id, payload)
      : await createItem<Product>('products', payload);
    onCmsChange(res.store);
    setEditingProduct(null);
    notify(isExisting ? 'Product updated.' : 'Product added to catalog.');
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CMSData;
      const updated = await importBackupJson(parsed);
      onCmsChange(updated);
      setSettingsDraft(updated.settings);
      setMenuDraft(updated.menus);
      notify('Backup restored successfully.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const filteredInquiries =
    inquiryFilter === 'all'
      ? cms.inquiries
      : cms.inquiries.filter((i) => i.status === inquiryFilter);

  const newInquiryCount = cms.inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-[#0B1F3A] text-white px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[#132D52]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#0D5CB6] font-bold text-xs">
            M
          </span>
          <span className="font-[var(--font-display)] font-semibold text-sm sm:text-base whitespace-nowrap">
            {cms.settings.companyName} — CMS Admin
          </span>
        </div>
        <div className="flex items-center gap-3">
          {toast && (
            <span className="hidden md:inline-block text-xs text-[#7DD3A8] font-medium">
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Live Website
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200">
          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setConfirmDeleteId(null);
                  if (id === 'settings') setSettingsDraft(cms.settings);
                  if (id === 'menus') setMenuDraft([...cms.menus].sort((a, b) => a.order - b.order));
                }}
                className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === id
                    ? 'bg-[#F2F7FD] text-[#0D5CB6]'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {id === 'inquiries' && newInquiryCount > 0 && (
                  <span className="text-xs font-semibold text-[#0D5CB6] tabular-nums">
                    {newInquiryCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-5 sm:p-8 max-w-[1200px] w-full">
          {toast && (
            <div className="md:hidden mb-4 rounded-md bg-[#F2FBF6] border border-[#198754]/25 px-3 py-2 text-xs font-medium text-[#146C43]">
              {toast}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Dashboard Overview</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Manage every product, category, service, brand, client, project, banner, inquiry, and SEO setting with no programming required.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  ['Products', cms.products.length],
                  ['Categories', cms.categories.length],
                  ['Brands', cms.brands.length],
                  ['Open Inquiries', newInquiryCount],
                ].map(([label, val]) => (
                  <div key={String(label)} className="bg-white border border-slate-200 rounded-lg p-5">
                    <div className="text-xs text-slate-500">{label}</div>
                    <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums mt-1">{val}</div>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-[#0B1F3A]">Recent Inquiries</h2>
                  <button
                    type="button"
                    onClick={() => setTab('inquiries')}
                    className="text-xs font-semibold text-[#0D5CB6]"
                  >
                    Open Inbox &rarr;
                  </button>
                </div>
                {cms.inquiries.length === 0 ? (
                  <p className="text-sm text-slate-500">No inquiries yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {cms.inquiries.slice(0, 5).map((inq) => (
                      <div key={inq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                        <div>
                          <span className="font-semibold text-[#0B1F3A]">{inq.name}</span>
                          <span className="text-slate-400 mx-1.5">·</span>
                          <span className="text-slate-600">{inq.organization || inq.email}</span>
                          {inq.productName && (
                            <span className="text-slate-500"> — {inq.productName}</span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-slate-500 capitalize">{inq.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setTab('products')} className={btnPrimary}>
                  <Plus className="w-4 h-4" />
                  Manage Products
                </button>
                <a href="/api/export/wordpress-zip" download className={btnGhost}>
                  <Download className="w-4 h-4" />
                  Download WordPress Package (.zip)
                </a>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0B1F3A]">Products</h1>
                  <p className="text-sm text-slate-600">Add unlimited medical products with galleries, technical specifications, brochures, and SEO meta.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      id: '',
                      name: '',
                      slug: '',
                      categoryId: cms.categories.find((c) => !c.parentId)?.id || '',
                      subcategoryId: '',
                      shortOverview: '',
                      detailedDescription: '',
                      mainImage: '',
                      galleryImages: [],
                      features: [],
                      specs: [{ label: 'Manufacturer / Model', value: '' }],
                      applications: [],
                      benefits: [],
                      manufacturer: '',
                      countryOfOrigin: '',
                      brochureUrl: '',
                      featured: false,
                      status: 'published',
                      seoTitle: '',
                      seoDescription: '',
                      updatedAt: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              {editingProduct ? (
                <ProductEditor
                  product={editingProduct}
                  categories={cms.categories}
                  onCancel={() => setEditingProduct(null)}
                  onSave={handleSaveProduct}
                />
              ) : (
                <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-sm border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                        <th className="px-4 py-3 font-semibold">Product</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Manufacturer</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cms.products.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-medium text-[#0B1F3A]">{p.name}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {cms.categories.find((c) => c.id === p.categoryId)?.name || '—'}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{p.manufacturer || '—'}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 capitalize">
                            {p.status}{p.featured ? ' · Featured' : ''}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(p)}
                              className="text-xs font-semibold text-[#0D5CB6] hover:underline"
                            >
                              Edit
                            </button>
                            {confirmDeleteId === p.id ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await deleteItem('products', p.id);
                                  onCmsChange(res.store);
                                  setConfirmDeleteId(null);
                                  notify('Product deleted.');
                                }}
                                className="text-xs font-semibold text-red-700 hover:underline"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                className="text-xs font-medium text-slate-500 hover:text-red-700"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0B1F3A]">Product Categories</h1>
                  <p className="text-sm text-slate-600">Create unlimited primary divisions and nested subcategories shown in the Mega Menu and Catalog.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingCategory({
                      id: '',
                      name: '',
                      slug: '',
                      parentId: null,
                      description: '',
                      imageUrl: '',
                      order: cms.categories.length + 1,
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />
                  Add Category
                </button>
              </div>

              {editingCategory && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const payload = {
                      ...editingCategory,
                      slug: editingCategory.slug.trim() || slugify(editingCategory.name),
                    };
                    const exists = cms.categories.some((c) => c.id === payload.id);
                    const res = exists
                      ? await updateItem<ProductCategory>('categories', payload.id, payload)
                      : await createItem<ProductCategory>('categories', payload);
                    onCmsChange(res.store);
                    setEditingCategory(null);
                    notify(exists ? 'Category updated.' : 'Category created.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Category Name *</label>
                      <input
                        required
                        className={inputCls}
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Parent Category</label>
                      <select
                        className={inputCls}
                        value={editingCategory.parentId || ''}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, parentId: e.target.value || null })
                        }
                      >
                        <option value="">None (Primary Division)</option>
                        {cms.categories
                          .filter((c) => !c.parentId && c.id !== editingCategory.id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={editingCategory.description}
                      onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    />
                  </div>
                  <AdminImageInput
                    label="Category Image URL or Upload"
                    value={editingCategory.imageUrl}
                    onChange={(url) => setEditingCategory({ ...editingCategory, imageUrl: url })}
                  />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Category</button>
                    <button type="button" onClick={() => setEditingCategory(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.categories.map((cat) => (
                  <div key={cat.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className={cat.parentId ? 'pl-5 text-slate-700' : 'font-semibold text-[#0B1F3A]'}>
                        {cat.parentId ? `↳ ${cat.name}` : cat.name}
                      </span>
                      <span className="ml-2 text-xs text-slate-400">/{cat.slug}</span>
                    </div>
                    <div className="space-x-3 whitespace-nowrap">
                      <button type="button" onClick={() => setEditingCategory(cat)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await deleteItem('categories', cat.id);
                          onCmsChange(res.store);
                          notify('Category removed.');
                        }}
                        className="text-xs text-slate-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BANNERS */}
          {tab === 'banners' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Homepage Banners</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingBanner({
                      id: '',
                      title: '',
                      subtitle: '',
                      ctaLabel: 'Explore Products',
                      ctaHref: '/products',
                      secondaryCtaLabel: 'Request a Quotation',
                      secondaryCtaHref: '/contact',
                      imageUrl: '',
                      active: true,
                      order: cms.banners.length + 1,
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Banner
                </button>
              </div>

              {editingBanner && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = cms.banners.some((b) => b.id === editingBanner.id);
                    const res = exists
                      ? await updateItem<HeroBanner>('banners', editingBanner.id, editingBanner)
                      : await createItem<HeroBanner>('banners', editingBanner);
                    onCmsChange(res.store);
                    setEditingBanner(null);
                    notify('Homepage banner saved.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <input
                    required
                    placeholder="Headline"
                    className={inputCls}
                    value={editingBanner.title}
                    onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  />
                  <textarea
                    rows={2}
                    placeholder="Subtitle"
                    className={inputCls}
                    value={editingBanner.subtitle}
                    onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input className={inputCls} placeholder="Primary Button Label" value={editingBanner.ctaLabel} onChange={(e) => setEditingBanner({ ...editingBanner, ctaLabel: e.target.value })} />
                    <input className={inputCls} placeholder="Primary Button Link (/products)" value={editingBanner.ctaHref} onChange={(e) => setEditingBanner({ ...editingBanner, ctaHref: e.target.value })} />
                  </div>
                  <AdminImageInput
                    label="Banner Background Image (16:9 recommended)"
                    value={editingBanner.imageUrl}
                    onChange={(url) => setEditingBanner({ ...editingBanner, imageUrl: url })}
                  />
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingBanner.active}
                      onChange={(e) => setEditingBanner({ ...editingBanner, active: e.target.checked })}
                    />
                    Active in homepage slider
                  </label>
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Banner</button>
                    <button type="button" onClick={() => setEditingBanner(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {cms.banners.map((b) => (
                  <div key={b.id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#0B1F3A] text-sm truncate">{b.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{b.active ? 'Active' : 'Hidden'} · Order {b.order}</div>
                    </div>
                    <div className="space-x-3 shrink-0">
                      <button type="button" onClick={() => setEditingBanner(b)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await deleteItem('banners', b.id);
                          onCmsChange(res.store);
                          notify('Banner deleted.');
                        }}
                        className="text-xs text-slate-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Services</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingService({
                      id: '',
                      title: '',
                      slug: '',
                      summary: '',
                      description: '',
                      imageUrl: '',
                      scopeItems: [],
                      order: cms.services.length + 1,
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Service
                </button>
              </div>
              {editingService && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const payload = { ...editingService, slug: editingService.slug || slugify(editingService.title) };
                    const exists = cms.services.some((s) => s.id === payload.id);
                    const res = exists
                      ? await updateItem<ServiceItem>('services', payload.id, payload)
                      : await createItem<ServiceItem>('services', payload);
                    onCmsChange(res.store);
                    setEditingService(null);
                    notify('Service saved.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <input required className={inputCls} placeholder="Service Title" value={editingService.title} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} />
                  <input className={inputCls} placeholder="Short Summary" value={editingService.summary} onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })} />
                  <textarea rows={3} className={inputCls} placeholder="Full Description" value={editingService.description} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} />
                  <textarea rows={3} className={inputCls} placeholder="Scope Items (one per line)" value={editingService.scopeItems.join('\n')} onChange={(e) => setEditingService({ ...editingService, scopeItems: splitLines(e.target.value) })} />
                  <AdminImageInput label="Service Image" value={editingService.imageUrl} onChange={(url) => setEditingService({ ...editingService, imageUrl: url })} />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Service</button>
                    <button type="button" onClick={() => setEditingService(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.services.map((s) => (
                  <div key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <span className="font-semibold text-[#0B1F3A]">{s.title}</span>
                    <div className="space-x-3 shrink-0">
                      <button type="button" onClick={() => setEditingService(s)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button type="button" onClick={async () => { const r = await deleteItem('services', s.id); onCmsChange(r.store); notify('Service deleted.'); }} className="text-xs text-slate-500 hover:text-red-700">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BRANDS */}
          {tab === 'brands' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Brands &amp; International Partners</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingBrand({ id: '', name: '', country: '', logoUrl: '', productCategories: [], description: '', websiteUrl: '' })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Brand
                </button>
              </div>
              {editingBrand && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = cms.brands.some((b) => b.id === editingBrand.id);
                    const res = exists
                      ? await updateItem<BrandPartner>('brands', editingBrand.id, editingBrand)
                      : await createItem<BrandPartner>('brands', editingBrand);
                    onCmsChange(res.store);
                    setEditingBrand(null);
                    notify('Brand profile saved.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input required className={inputCls} placeholder="Brand / Manufacturer Name" value={editingBrand.name} onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })} />
                    <input className={inputCls} placeholder="Country" value={editingBrand.country} onChange={(e) => setEditingBrand({ ...editingBrand, country: e.target.value })} />
                  </div>
                  <input className={inputCls} placeholder="Product Categories (comma-separated)" value={editingBrand.productCategories.join(', ')} onChange={(e) => setEditingBrand({ ...editingBrand, productCategories: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} />
                  <input className={inputCls} placeholder="Official Website URL (https://...)" value={editingBrand.websiteUrl} onChange={(e) => setEditingBrand({ ...editingBrand, websiteUrl: e.target.value })} />
                  <textarea rows={2} className={inputCls} placeholder="Company Description" value={editingBrand.description} onChange={(e) => setEditingBrand({ ...editingBrand, description: e.target.value })} />
                  <AdminImageInput label="Brand Logo" value={editingBrand.logoUrl} onChange={(url) => setEditingBrand({ ...editingBrand, logoUrl: url })} />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Brand</button>
                    <button type="button" onClick={() => setEditingBrand(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.brands.map((b) => (
                  <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-[#0B1F3A]">{b.name}</span>
                      <span className="text-xs text-slate-500 ml-2">· {b.country}</span>
                    </div>
                    <div className="space-x-3">
                      <button type="button" onClick={() => setEditingBrand(b)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button type="button" onClick={async () => { const r = await deleteItem('brands', b.id); onCmsChange(r.store); notify('Brand removed.'); }} className="text-xs text-slate-500 hover:text-red-700">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CLIENTS */}
          {tab === 'clients' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Our Clients</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingClient({ id: '', name: '', sector: 'Hospital', city: 'Dhaka', logoUrl: '', projectInfo: '' })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Client
                </button>
              </div>
              {editingClient && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = cms.clients.some((c) => c.id === editingClient.id);
                    const res = exists
                      ? await updateItem<ClientItem>('clients', editingClient.id, editingClient)
                      : await createItem<ClientItem>('clients', editingClient);
                    onCmsChange(res.store);
                    setEditingClient(null);
                    notify('Client saved.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input required className={inputCls} placeholder="Client Name" value={editingClient.name} onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })} />
                    <select className={inputCls} value={editingClient.sector} onChange={(e) => setEditingClient({ ...editingClient, sector: e.target.value as ClientSector })}>
                      {['Hospital', 'Medical College', 'Diagnostic Center', 'Government Healthcare', 'Private Healthcare', 'Research Institution'].map((sec) => (
                        <option key={sec} value={sec}>{sec}</option>
                      ))}
                    </select>
                    <input className={inputCls} placeholder="City" value={editingClient.city} onChange={(e) => setEditingClient({ ...editingClient, city: e.target.value })} />
                  </div>
                  <textarea rows={2} className={inputCls} placeholder="Project / Authorization Note" value={editingClient.projectInfo} onChange={(e) => setEditingClient({ ...editingClient, projectInfo: e.target.value })} />
                  <AdminImageInput label="Client Logo" value={editingClient.logoUrl} onChange={(url) => setEditingClient({ ...editingClient, logoUrl: url })} />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Client</button>
                    <button type="button" onClick={() => setEditingClient(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.clients.map((c) => (
                  <div key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-[#0B1F3A]">{c.name}</span>
                      <span className="text-xs text-slate-500 ml-2">· {c.sector} · {c.city}</span>
                    </div>
                    <div className="space-x-3">
                      <button type="button" onClick={() => setEditingClient(c)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button type="button" onClick={async () => { const r = await deleteItem('clients', c.id); onCmsChange(r.store); notify('Client removed.'); }} className="text-xs text-slate-500 hover:text-red-700">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROJECTS */}
          {tab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Projects &amp; Installations</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      id: '',
                      name: '',
                      clientName: '',
                      location: 'Dhaka, Bangladesh',
                      category: 'Diagnostic Imaging',
                      equipmentSupplied: [],
                      description: '',
                      images: [],
                      completionDate: '2026-12',
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Project
                </button>
              </div>
              {editingProject && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = cms.projects.some((p) => p.id === editingProject.id);
                    const res = exists
                      ? await updateItem<ProjectItem>('projects', editingProject.id, editingProject)
                      : await createItem<ProjectItem>('projects', editingProject);
                    onCmsChange(res.store);
                    setEditingProject(null);
                    notify('Project saved.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input required className={inputCls} placeholder="Project Name" value={editingProject.name} onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })} />
                    <input className={inputCls} placeholder="Client Name" value={editingProject.clientName} onChange={(e) => setEditingProject({ ...editingProject, clientName: e.target.value })} />
                    <input className={inputCls} placeholder="Location" value={editingProject.location} onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })} />
                    <input className={inputCls} placeholder="Completion Date (YYYY-MM)" value={editingProject.completionDate} onChange={(e) => setEditingProject({ ...editingProject, completionDate: e.target.value })} />
                  </div>
                  <input className={inputCls} placeholder="Equipment Supplied (comma-separated)" value={editingProject.equipmentSupplied.join(', ')} onChange={(e) => setEditingProject({ ...editingProject, equipmentSupplied: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} />
                  <textarea rows={3} className={inputCls} placeholder="Project Description" value={editingProject.description} onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })} />
                  <AdminImageInput
                    label="Primary Project Photo"
                    value={editingProject.images[0] || ''}
                    onChange={(url) =>
                      setEditingProject({
                        ...editingProject,
                        images: [url, ...editingProject.images.slice(1)].filter(Boolean),
                      })
                    }
                  />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Project</button>
                    <button type="button" onClick={() => setEditingProject(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.projects.map((p) => (
                  <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-[#0B1F3A]">{p.name}</span>
                      <span className="text-xs text-slate-500 ml-2 tabular-nums">· {p.completionDate}</span>
                    </div>
                    <div className="space-x-3">
                      <button type="button" onClick={() => setEditingProject(p)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button type="button" onClick={async () => { const r = await deleteItem('projects', p.id); onCmsChange(r.store); notify('Project deleted.'); }} className="text-xs text-slate-500 hover:text-red-700">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NEWS */}
          {tab === 'news' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">News &amp; Updates</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingNews({
                      id: '',
                      title: '',
                      slug: '',
                      category: 'Updates',
                      publishDate: new Date().toISOString().slice(0, 10),
                      excerpt: '',
                      content: '',
                      imageUrl: '',
                      seoTitle: '',
                      seoDescription: '',
                    })
                  }
                  className={btnPrimary}
                >
                  <Plus className="w-4 h-4" />Add Article
                </button>
              </div>
              {editingNews && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const payload = { ...editingNews, slug: editingNews.slug || slugify(editingNews.title) };
                    const exists = cms.news.some((n) => n.id === payload.id);
                    const res = exists
                      ? await updateItem<NewsPost>('news', payload.id, payload)
                      : await createItem<NewsPost>('news', payload);
                    onCmsChange(res.store);
                    setEditingNews(null);
                    notify('Article published.');
                  }}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <input required className={inputCls} placeholder="Article Title" value={editingNews.title} onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input className={inputCls} placeholder="Category" value={editingNews.category} onChange={(e) => setEditingNews({ ...editingNews, category: e.target.value })} />
                    <input type="date" className={inputCls} value={editingNews.publishDate} onChange={(e) => setEditingNews({ ...editingNews, publishDate: e.target.value })} />
                  </div>
                  <input className={inputCls} placeholder="Short Excerpt" value={editingNews.excerpt} onChange={(e) => setEditingNews({ ...editingNews, excerpt: e.target.value })} />
                  <textarea rows={5} className={inputCls} placeholder="Article Body" value={editingNews.content} onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })} />
                  <AdminImageInput label="Featured Image" value={editingNews.imageUrl} onChange={(url) => setEditingNews({ ...editingNews, imageUrl: url })} />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Article</button>
                    <button type="button" onClick={() => setEditingNews(null)} className={btnGhost}>Cancel</button>
                  </div>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {cms.news.map((n) => (
                  <div key={n.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-[#0B1F3A]">{n.title}</span>
                      <span className="text-xs text-slate-500 ml-2 tabular-nums">· {n.publishDate}</span>
                    </div>
                    <div className="space-x-3 shrink-0">
                      <button type="button" onClick={() => setEditingNews(n)} className="text-xs font-semibold text-[#0D5CB6]">Edit</button>
                      <button type="button" onClick={async () => { const r = await deleteItem('news', n.id); onCmsChange(r.store); notify('Article deleted.'); }} className="text-xs text-slate-500 hover:text-red-700">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INQUIRIES */}
          {tab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Inquiries &amp; Quotations</h1>
                <div className="flex gap-1.5">
                  {(['all', 'new', 'reviewed', 'quoted', 'closed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryFilter(st)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize ${
                        inquiryFilter === st
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {filteredInquiries.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-lg p-8 text-sm text-slate-500 text-center">
                    No inquiries match this filter.
                  </div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <div key={inq.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-[#0B1F3A]">
                            {inq.name} {inq.organization ? `· ${inq.organization}` : ''}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {inq.email} · {inq.phone || 'No phone'} · {new Date(inq.createdAt).toLocaleString()}
                          </div>
                          {(inq.productName || inq.serviceName) && (
                            <div className="text-xs font-medium text-[#0D5CB6] mt-1">
                              Regarding: {inq.productName || inq.serviceName}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={inq.status}
                            onChange={async (e) => {
                              const r = await updateInquiryStatus(inq.id, e.target.value as InquiryItem['status']);
                              onCmsChange(r.store);
                              notify('Inquiry status updated.');
                            }}
                            className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="quoted">Quoted</option>
                            <option value="closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await deleteInquiry(inq.id);
                              onCmsChange(r.store);
                              notify('Inquiry deleted.');
                            }}
                            aria-label="Delete inquiry"
                            className="p-1.5 text-slate-400 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 whitespace-pre-line">{inq.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* MENUS */}
          {tab === 'menus' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#0B1F3A]">Navigation Menus</h1>
                  <p className="text-sm text-slate-600">Reorder, rename, or toggle visibility of sticky navigation links.</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const normalized = menuDraft.map((m, idx) => ({ ...m, order: idx + 1 }));
                    const updated = await replaceCollection('menus', normalized);
                    onCmsChange(updated);
                    notify('Navigation menu saved.');
                  }}
                  className={btnPrimary}
                >
                  <Save className="w-4 h-4" />Save Menus
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {menuDraft.map((m, idx) => (
                  <div key={m.id} className="p-4 flex flex-wrap items-center gap-3">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...menuDraft];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setMenuDraft(next);
                        }}
                        className="p-0.5 text-slate-400 hover:text-[#0B1F3A] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === menuDraft.length - 1}
                        onClick={() => {
                          const next = [...menuDraft];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          setMenuDraft(next);
                        }}
                        className="p-0.5 text-slate-400 hover:text-[#0B1F3A] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      className="flex-1 min-w-[140px] rounded border border-slate-300 px-3 py-1.5 text-sm"
                      value={m.label}
                      onChange={(e) => {
                        const next = [...menuDraft];
                        next[idx] = { ...m, label: e.target.value };
                        setMenuDraft(next);
                      }}
                    />
                    <input
                      className="flex-1 min-w-[140px] rounded border border-slate-300 px-3 py-1.5 text-sm font-mono text-xs"
                      value={m.href}
                      onChange={(e) => {
                        const next = [...menuDraft];
                        next[idx] = { ...m, href: e.target.value };
                        setMenuDraft(next);
                      }}
                    />
                    <label className="text-xs flex items-center gap-1.5 text-slate-600">
                      <input
                        type="checkbox"
                        checked={m.visible}
                        onChange={(e) => {
                          const next = [...menuDraft];
                          next[idx] = { ...m, visible: e.target.checked };
                          setMenuDraft(next);
                        }}
                      />
                      Visible
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS / CONTACT / FOOTER / SEO */}
          {tab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const updated = await updateSettings(settingsDraft);
                onCmsChange(updated);
                notify('Site, Contact, Footer & SEO settings saved.');
              }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#0B1F3A]">Contact, Footer &amp; SEO Settings</h1>
                <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save All Settings</button>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-sm font-semibold text-[#0B1F3A]">Company Identity</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Company Name</label>
                    <input className={inputCls} value={settingsDraft.companyName} onChange={(e) => setSettingsDraft({ ...settingsDraft, companyName: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Tagline</label>
                    <input className={inputCls} value={settingsDraft.tagline} onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })} />
                  </div>
                </div>
                <AdminImageInput label="Company Logo (optional)" value={settingsDraft.logoUrl} onChange={(url) => setSettingsDraft({ ...settingsDraft, logoUrl: url })} />
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Short Company Profile</label>
                  <textarea rows={2} className={inputCls} value={settingsDraft.shortProfile} onChange={(e) => setSettingsDraft({ ...settingsDraft, shortProfile: e.target.value })} />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-sm font-semibold text-[#0B1F3A]">Contact Information &amp; Google Maps</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputCls} placeholder="Office Address" value={settingsDraft.address} onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })} />
                  <input className={inputCls} placeholder="Telephone" value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} />
                  <input className={inputCls} placeholder="Mobile / WhatsApp" value={settingsDraft.whatsapp} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })} />
                  <input className={inputCls} placeholder="Official Email" value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} />
                  <input className={inputCls} placeholder="Website URL" value={settingsDraft.website} onChange={(e) => setSettingsDraft({ ...settingsDraft, website: e.target.value })} />
                  <input className={inputCls} placeholder="Business Hours" value={settingsDraft.businessHours} onChange={(e) => setSettingsDraft({ ...settingsDraft, businessHours: e.target.value })} />
                </div>
                <input className={inputCls} placeholder="Google Maps Embed URL" value={settingsDraft.googleMapsEmbedUrl} onChange={(e) => setSettingsDraft({ ...settingsDraft, googleMapsEmbedUrl: e.target.value })} />
                <input className={inputCls} placeholder="Google Maps Directions Link" value={settingsDraft.googleMapsDirectionsUrl} onChange={(e) => setSettingsDraft({ ...settingsDraft, googleMapsDirectionsUrl: e.target.value })} />
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-sm font-semibold text-[#0B1F3A]">Social Links, Footer &amp; Legal</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input className={inputCls} placeholder="Facebook URL" value={settingsDraft.socialLinks.facebook} onChange={(e) => setSettingsDraft({ ...settingsDraft, socialLinks: { ...settingsDraft.socialLinks, facebook: e.target.value } })} />
                  <input className={inputCls} placeholder="LinkedIn URL" value={settingsDraft.socialLinks.linkedin} onChange={(e) => setSettingsDraft({ ...settingsDraft, socialLinks: { ...settingsDraft.socialLinks, linkedin: e.target.value } })} />
                  <input className={inputCls} placeholder="YouTube URL" value={settingsDraft.socialLinks.youtube} onChange={(e) => setSettingsDraft({ ...settingsDraft, socialLinks: { ...settingsDraft.socialLinks, youtube: e.target.value } })} />
                </div>
                <input className={inputCls} placeholder="Copyright Text" value={settingsDraft.copyrightText} onChange={(e) => setSettingsDraft({ ...settingsDraft, copyrightText: e.target.value })} />
                <textarea rows={3} className={inputCls} placeholder="Privacy Policy" value={settingsDraft.privacyPolicy} onChange={(e) => setSettingsDraft({ ...settingsDraft, privacyPolicy: e.target.value })} />
                <textarea rows={3} className={inputCls} placeholder="Terms & Conditions" value={settingsDraft.termsAndConditions} onChange={(e) => setSettingsDraft({ ...settingsDraft, termsAndConditions: e.target.value })} />
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-sm font-semibold text-[#0B1F3A]">SEO, Analytics &amp; Search Console</h2>
                <input className={inputCls} placeholder="Default SEO Title" value={settingsDraft.seoTitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, seoTitle: e.target.value })} />
                <textarea rows={2} className={inputCls} placeholder="Default SEO Meta Description" value={settingsDraft.seoDescription} onChange={(e) => setSettingsDraft({ ...settingsDraft, seoDescription: e.target.value })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputCls} placeholder="Google Analytics Measurement ID (G-...)" value={settingsDraft.gaMeasurementId} onChange={(e) => setSettingsDraft({ ...settingsDraft, gaMeasurementId: e.target.value })} />
                  <input className={inputCls} placeholder="Google Search Console Verification Code" value={settingsDraft.gscVerificationCode} onChange={(e) => setSettingsDraft({ ...settingsDraft, gscVerificationCode: e.target.value })} />
                </div>
              </div>
            </form>
          )}

          {/* WORDPRESS & CPANEL EXPORT */}
          {tab === 'export' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#0B1F3A]">WordPress CMS &amp; cPanel Delivery Package</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Download a complete installable package generated directly from your current live catalog, services, brands, clients, projects, and settings.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[#0B1F3A]">Full WordPress &amp; cPanel Package (.zip)</h2>
                <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-5">
                  <li><code>medcore-theme/</code> — Custom responsive WordPress corporate theme (PHP templates, CSS, JS, sticky header, product archive &amp; detail templates, multi-column footer)</li>
                  <li><code>medcore-plugin/medcore-catalog.php</code> — Custom Plugin registering CPTs (<code>Products</code>, <code>Services</code>, <code>Brands</code>, <code>Clients</code>, <code>Projects</code>, <code>Inquiries</code>), hierarchical taxonomy, technical specification meta boxes, settings screen, and spam-protected AJAX inquiry form</li>
                  <li><code>import/medcore-content.wxr.xml</code> — Ready-to-import WordPress XML containing your live catalog entries</li>
                  <li><code>database/schema-reference.sql</code> — WordPress MySQL structure &amp; meta key documentation</li>
                  <li><code>README-CPANEL-INSTALLATION.md</code> — Step-by-step cPanel upload, SSL, permalink, backup, and Admin guide</li>
                </ul>
                <div className="pt-2 flex flex-wrap gap-3">
                  <a href="/api/export/wordpress-zip" download className={btnPrimary}>
                    <Download className="w-4 h-4" />
                    Download WordPress Package (.zip)
                  </a>
                  <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className={btnGhost}>
                    <ExternalLink className="w-4 h-4" />
                    View Live XML Sitemap
                  </a>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0B1F3A]">Backup &amp; Restore</h2>
                <div className="flex flex-wrap gap-3">
                  <a href="/api/export/json" download className={btnGhost}>
                    <Download className="w-4 h-4" />
                    Export JSON Backup
                  </a>
                  <label className={`${btnGhost} cursor-pointer`}>
                    <Upload className="w-4 h-4" />
                    Restore JSON Backup
                    <input type="file" accept="application/json" onChange={handleImportJsonFile} className="hidden" />
                  </label>
                  {confirmReset ? (
                    <button
                      type="button"
                      onClick={async () => {
                        const fresh = await resetCMSData();
                        onCmsChange(fresh);
                        setSettingsDraft(fresh.settings);
                        setMenuDraft(fresh.menus);
                        setConfirmReset(false);
                        notify('CMS reset to initial demo data.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-red-700 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Confirm Reset
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className={btnGhost}
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Demo Data
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* Dedicated Product Editor Form with Dynamic Specs Table */
function ProductEditor({
  product,
  categories,
  onSave,
  onCancel,
}: {
  product: Product;
  categories: ProductCategory[];
  onSave: (p: Product) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Product>(product);
  const topCats = categories.filter((c) => !c.parentId);
  const subCats = categories.filter((c) => c.parentId === draft.categoryId);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSave(draft);
      }}
      className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
    >
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          {product.id ? 'Edit Product' : 'Add New Product'}
        </h2>
        <button type="button" onClick={onCancel} aria-label="Close editor" className="p-1 text-slate-500 hover:text-[#0B1F3A]">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Product Name *</label>
          <input required className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">URL Slug</label>
          <input className={inputCls} placeholder="auto-generated-from-name" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Primary Category</label>
          <select className={inputCls} value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value, subcategoryId: '' })}>
            {topCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Subcategory</label>
          <select className={inputCls} value={draft.subcategoryId || ''} onChange={(e) => setDraft({ ...draft, subcategoryId: e.target.value })}>
            <option value="">None</option>
            {subCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Manufacturer / Brand</label>
          <input className={inputCls} value={draft.manufacturer} onChange={(e) => setDraft({ ...draft, manufacturer: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Country of Origin</label>
          <input className={inputCls} value={draft.countryOfOrigin} onChange={(e) => setDraft({ ...draft, countryOfOrigin: e.target.value })} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AdminImageInput label="Main Product Image" value={draft.mainImage} onChange={(url) => setDraft({ ...draft, mainImage: url })} />
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Brochure PDF URL (optional)</label>
          <input className={inputCls} placeholder="https://.../brochure.pdf" value={draft.brochureUrl} onChange={(e) => setDraft({ ...draft, brochureUrl: e.target.value })} />
          <label className="block text-xs font-medium text-slate-700 mt-3 mb-1">Gallery Image URLs (one per line)</label>
          <textarea rows={2} className={inputCls} value={draft.galleryImages.join('\n')} onChange={(e) => setDraft({ ...draft, galleryImages: splitLines(e.target.value) })} />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Product Overview</label>
        <textarea rows={2} className={inputCls} value={draft.shortOverview} onChange={(e) => setDraft({ ...draft, shortOverview: e.target.value })} />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Detailed Description</label>
        <textarea rows={4} className={inputCls} value={draft.detailedDescription} onChange={(e) => setDraft({ ...draft, detailedDescription: e.target.value })} />
      </div>

      {/* Dynamic Technical Specifications */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#0B1F3A]">Technical Specifications</label>
          <button
            type="button"
            onClick={() => setDraft({ ...draft, specs: [...draft.specs, { label: '', value: '' }] })}
            className="text-xs font-semibold text-[#0D5CB6]"
          >
            + Add Spec Row
          </button>
        </div>
        {draft.specs.map((row, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              className={`sm:col-span-5 ${inputCls}`}
              placeholder="Parameter (e.g. Display Size)"
              value={row.label}
              onChange={(e) => {
                const next = [...draft.specs];
                next[idx] = { ...row, label: e.target.value };
                setDraft({ ...draft, specs: next });
              }}
            />
            <input
              className={`sm:col-span-6 ${inputCls}`}
              placeholder="Verified Specification Value"
              value={row.value}
              onChange={(e) => {
                const next = [...draft.specs];
                next[idx] = { ...row, value: e.target.value };
                setDraft({ ...draft, specs: next });
              }}
            />
            <button
              type="button"
              onClick={() => setDraft({ ...draft, specs: draft.specs.filter((_, i) => i !== idx) })}
              className="sm:col-span-1 text-xs text-slate-400 hover:text-red-700 flex items-center justify-center"
              aria-label="Remove row"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Key Features (one per line)</label>
          <textarea rows={4} className={inputCls} value={draft.features.join('\n')} onChange={(e) => setDraft({ ...draft, features: splitLines(e.target.value) })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Applications (one per line)</label>
          <textarea rows={4} className={inputCls} value={draft.applications.join('\n')} onChange={(e) => setDraft({ ...draft, applications: splitLines(e.target.value) })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Benefits (one per line)</label>
          <textarea rows={4} className={inputCls} value={draft.benefits.join('\n')} onChange={(e) => setDraft({ ...draft, benefits: splitLines(e.target.value) })} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        <input className={inputCls} placeholder="SEO Title" value={draft.seoTitle} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} />
        <input className={inputCls} placeholder="SEO Meta Description" value={draft.seoDescription} onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} />
            Featured on Homepage
          </label>
          <select className="rounded border border-slate-300 px-2.5 py-1 text-xs" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as 'published' | 'draft' })}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}><Save className="w-4 h-4" />Save Product</button>
        </div>
      </div>
    </form>
  );
}
