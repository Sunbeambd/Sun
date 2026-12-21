import { useCallback, useEffect, useState } from 'react';
import { fetchCMS } from './lib/cmsClient.ts';
import type { CMSData } from './types/cms.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { ProductsPage } from './components/ProductsPage.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import {
  AboutPage,
  BrandsPage,
  ClientsPage,
  ContactPage,
  LegalPage,
  NewsPage,
  ProjectsPage,
  ServicesPage,
} from './components/SecondaryPages.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';

function getCurrentLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export default function App() {
  const [cms, setCms] = useState<CMSData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loc, setLoc] = useState(getCurrentLocation);

  const navigate = useCallback((to: string) => {
    const clean = to.startsWith('/') ? to : `/${to}`;
    window.history.pushState({}, '', clean);
    const [pathname, rawSearch] = clean.split('?');
    setLoc({
      pathname: pathname || '/',
      search: rawSearch ? `?${rawSearch}` : '',
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setLoc(getCurrentLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCMS()
      .then((data) => {
        if (active) setCms(data);
      })
      .catch(() => {
        if (active) setLoadError('Could not load CMS data from the server.');
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync dynamic document SEO title & description
  useEffect(() => {
    if (!cms) return;
    let title = cms.settings.seoTitle || cms.settings.companyName;
    let desc = cms.settings.seoDescription;

    if (loc.pathname.startsWith('/products/')) {
      const slug = loc.pathname.replace('/products/', '').split('/')[0];
      const p = cms.products.find((item) => item.slug === slug);
      if (p) {
        title = p.seoTitle || `${p.name} | ${cms.settings.companyName}`;
        desc = p.seoDescription || p.shortOverview;
      }
    } else if (loc.pathname.startsWith('/news/')) {
      const slug = loc.pathname.replace('/news/', '').split('/')[0];
      const n = cms.news.find((item) => item.slug === slug);
      if (n) {
        title = n.seoTitle || `${n.title} | ${cms.settings.companyName}`;
        desc = n.seoDescription || n.excerpt;
      }
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && desc) metaDesc.setAttribute('content', desc);
  }, [cms, loc.pathname]);

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#F6F8FB]">
        <h1 className="text-xl font-bold text-[#0B1F3A]">{loadError}</h1>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-md bg-[#0D5CB6] px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!cms) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-500 text-sm">
        Loading medical equipment catalog...
      </div>
    );
  }

  // Dedicated CMS Admin view (no public navbar/footer clutter)
  if (loc.pathname === '/admin' || loc.pathname.startsWith('/admin/')) {
    return <AdminDashboard cms={cms} onCmsChange={setCms} navigate={navigate} />;
  }

  const params = new URLSearchParams(loc.search);
  const query = params.get('q') || '';
  const path = loc.pathname;

  let page = <HomePage cms={cms} navigate={navigate} />;

  if (path === '/about') {
    page = <AboutPage cms={cms} navigate={navigate} />;
  } else if (path === '/products') {
    page = <ProductsPage cms={cms} initialQuery={query} navigate={navigate} />;
  } else if (path.startsWith('/categories/')) {
    const slug = path.replace('/categories/', '').split('/')[0];
    page = <ProductsPage cms={cms} categorySlug={slug} initialQuery={query} navigate={navigate} />;
  } else if (path.startsWith('/products/')) {
    const slug = path.replace('/products/', '').split('/')[0];
    page = <ProductDetailPage cms={cms} slug={slug} navigate={navigate} />;
  } else if (path === '/services') {
    page = <ServicesPage cms={cms} navigate={navigate} />;
  } else if (path.startsWith('/services/')) {
    const slug = path.replace('/services/', '').split('/')[0];
    page = <ServicesPage cms={cms} slug={slug} navigate={navigate} />;
  } else if (path === '/brands') {
    page = <BrandsPage cms={cms} />;
  } else if (path === '/clients') {
    page = <ClientsPage cms={cms} />;
  } else if (path === '/projects') {
    page = <ProjectsPage cms={cms} />;
  } else if (path === '/news') {
    page = <NewsPage cms={cms} navigate={navigate} />;
  } else if (path.startsWith('/news/')) {
    const slug = path.replace('/news/', '').split('/')[0];
    page = <NewsPage cms={cms} slug={slug} navigate={navigate} />;
  } else if (path === '/contact') {
    page = <ContactPage cms={cms} />;
  } else if (path === '/privacy') {
    page = (
      <LegalPage
        title="Privacy Policy"
        content={cms.settings.privacyPolicy}
        companyName={cms.settings.companyName}
      />
    );
  } else if (path === '/terms') {
    page = (
      <LegalPage
        title="Terms & Conditions"
        content={cms.settings.termsAndConditions}
        companyName={cms.settings.companyName}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar cms={cms} currentPath={path} navigate={navigate} />
      <div className="flex-1">{page}</div>
      <Footer cms={cms} navigate={navigate} />
    </div>
  );
}
