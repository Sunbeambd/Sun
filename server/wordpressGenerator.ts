import JSZip from 'jszip';
import type { CMSData } from '../src/types/cms.ts';

function escXml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cdata(str: string): string {
  return `<![CDATA[${String(str ?? '').replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;
}

function buildWxrXml(data: CMSData): string {
  const siteUrl = data.settings.website || 'https://www.yourcompany-bd.com';
  const now = new Date().toUTCString();
  let itemId = 100;

  const termEntries = data.categories
    .map((cat, idx) => {
      const parentSlug = cat.parentId
        ? data.categories.find((c) => c.id === cat.parentId)?.slug || ''
        : '';
      return `
  <wp:term>
    <wp:term_id>${idx + 1}</wp:term_id>
    <wp:term_taxonomy>mc_product_cat</wp:term_taxonomy>
    <wp:term_slug>${escXml(cat.slug)}</wp:term_slug>
    <wp:term_parent>${escXml(parentSlug)}</wp:term_parent>
    <wp:term_name>${cdata(cat.name)}</wp:term_name>
    <wp:term_description>${cdata(cat.description)}</wp:term_description>
  </wp:term>`;
    })
    .join('\n');

  const productItems = data.products
    .map((p) => {
      itemId += 1;
      const cat = data.categories.find((c) => c.id === p.categoryId);
      const sub = data.categories.find((c) => c.id === p.subcategoryId);
      const catNodes = [cat, sub]
        .filter(Boolean)
        .map(
          (c) =>
            `<category domain="mc_product_cat" nicename="${escXml(c!.slug)}">${cdata(c!.name)}</category>`
        )
        .join('\n    ');
      return `
  <item>
    <title>${cdata(p.name)}</title>
    <link>${escXml(siteUrl)}/products/${escXml(p.slug)}/</link>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:post_name>${escXml(p.slug)}</wp:post_name>
    <wp:status>${p.status === 'published' ? 'publish' : 'draft'}</wp:status>
    <wp:post_type>mc_product</wp:post_type>
    <excerpt:encoded>${cdata(p.shortOverview)}</excerpt:encoded>
    <content:encoded>${cdata(p.detailedDescription)}</content:encoded>
    ${catNodes}
    <wp:postmeta><wp:meta_key>_mc_manufacturer</wp:meta_key><wp:meta_value>${cdata(p.manufacturer)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_origin</wp:meta_key><wp:meta_value>${cdata(p.countryOfOrigin)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_brochure_url</wp:meta_key><wp:meta_value>${cdata(p.brochureUrl)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_featured</wp:meta_key><wp:meta_value>${cdata(p.featured ? '1' : '0')}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_features_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(p.features))}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_specs_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(p.specs))}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_applications_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(p.applications))}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_benefits_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(p.benefits))}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_seo_title</wp:meta_key><wp:meta_value>${cdata(p.seoTitle)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_seo_desc</wp:meta_key><wp:meta_value>${cdata(p.seoDescription)}</wp:meta_value></wp:postmeta>
  </item>`;
    })
    .join('\n');

  const serviceItems = data.services
    .map((s) => {
      itemId += 1;
      return `
  <item>
    <title>${cdata(s.title)}</title>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:post_name>${escXml(s.slug)}</wp:post_name>
    <wp:status>publish</wp:status>
    <wp:post_type>mc_service</wp:post_type>
    <excerpt:encoded>${cdata(s.summary)}</excerpt:encoded>
    <content:encoded>${cdata(s.description)}</content:encoded>
    <wp:postmeta><wp:meta_key>_mc_scope_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(s.scopeItems))}</wp:meta_value></wp:postmeta>
  </item>`;
    })
    .join('\n');

  const brandItems = data.brands
    .map((b) => {
      itemId += 1;
      return `
  <item>
    <title>${cdata(b.name)}</title>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:status>publish</wp:status>
    <wp:post_type>mc_brand</wp:post_type>
    <content:encoded>${cdata(b.description)}</content:encoded>
    <wp:postmeta><wp:meta_key>_mc_country</wp:meta_key><wp:meta_value>${cdata(b.country)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_website</wp:meta_key><wp:meta_value>${cdata(b.websiteUrl)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_categories_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(b.productCategories))}</wp:meta_value></wp:postmeta>
  </item>`;
    })
    .join('\n');

  const clientItems = data.clients
    .map((c) => {
      itemId += 1;
      return `
  <item>
    <title>${cdata(c.name)}</title>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:status>publish</wp:status>
    <wp:post_type>mc_client</wp:post_type>
    <content:encoded>${cdata(c.projectInfo)}</content:encoded>
    <wp:postmeta><wp:meta_key>_mc_sector</wp:meta_key><wp:meta_value>${cdata(c.sector)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_city</wp:meta_key><wp:meta_value>${cdata(c.city)}</wp:meta_value></wp:postmeta>
  </item>`;
    })
    .join('\n');

  const projectItems = data.projects
    .map((pr) => {
      itemId += 1;
      return `
  <item>
    <title>${cdata(pr.name)}</title>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:status>publish</wp:status>
    <wp:post_type>mc_project</wp:post_type>
    <content:encoded>${cdata(pr.description)}</content:encoded>
    <wp:postmeta><wp:meta_key>_mc_client</wp:meta_key><wp:meta_value>${cdata(pr.clientName)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_location</wp:meta_key><wp:meta_value>${cdata(pr.location)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_completion_date</wp:meta_key><wp:meta_value>${cdata(pr.completionDate)}</wp:meta_value></wp:postmeta>
    <wp:postmeta><wp:meta_key>_mc_equipment_json</wp:meta_key><wp:meta_value>${cdata(JSON.stringify(pr.equipmentSupplied))}</wp:meta_value></wp:postmeta>
  </item>`;
    })
    .join('\n');

  const newsItems = data.news
    .map((n) => {
      itemId += 1;
      return `
  <item>
    <title>${cdata(n.title)}</title>
    <wp:post_id>${itemId}</wp:post_id>
    <wp:post_name>${escXml(n.slug)}</wp:post_name>
    <wp:status>publish</wp:status>
    <wp:post_type>post</wp:post_type>
    <excerpt:encoded>${cdata(n.excerpt)}</excerpt:encoded>
    <content:encoded>${cdata(n.content)}</content:encoded>
    <category domain="category" nicename="news">${cdata(n.category)}</category>
  </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"
  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wfw="http://wellformedweb.org/CommentAPI/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:wp="http://wordpress.org/export/1.2/"
>
<channel>
  <title>${cdata(data.settings.companyName)}</title>
  <link>${escXml(siteUrl)}</link>
  <description>${cdata(data.settings.tagline)}</description>
  <pubDate>${now}</pubDate>
  <language>en-US</language>
  <wp:wxr_version>1.2</wp:wxr_version>
  <wp:base_site_url>${escXml(siteUrl)}</wp:base_site_url>
  <wp:base_blog_url>${escXml(siteUrl)}</wp:base_blog_url>
${termEntries}
${productItems}
${serviceItems}
${brandItems}
${clientItems}
${projectItems}
${newsItems}
</channel>
</rss>`;
}

export async function generateWordPressZip(data: CMSData): Promise<Buffer> {
  const zip = new JSZip();
  const s = data.settings;

  // 1. Custom WordPress Theme (medcore-theme)
  zip.file(
    'medcore-theme/style.css',
    `/*
Theme Name: Medcore Corporate Medical Theme
Theme URI: ${s.website || 'https://example.com'}
Author: ${s.companyName}
Description: Custom responsive WordPress corporate theme for medical equipment importers, suppliers, distributors, and biomedical service providers. Compatible with standard cPanel PHP/MySQL hosting.
Version: 1.0.0
Requires at least: 6.2
Requires PHP: 7.4
Text Domain: medcore
*/
`
  );

  zip.file(
    'medcore-theme/assets/css/theme.css',
    `:root {
  --mc-navy: #0B1F3A;
  --mc-blue: #0D5CB6;
  --mc-blue-dark: #094A94;
  --mc-green: #198754;
  --mc-border: #E2E8F0;
  --mc-surface: #F6F8FB;
  --mc-text: #0F172A;
  --mc-muted: #475569;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Public Sans', system-ui, -apple-system, sans-serif; color: var(--mc-text); background: #fff; line-height: 1.6; }
h1, h2, h3, h4 { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: var(--mc-navy); margin-top: 0; }
a { color: var(--mc-blue); text-decoration: none; }
.mc-container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.mc-header { position: sticky; top: 0; z-index: 50; background: #fff; border-bottom: 1px solid var(--mc-border); }
.mc-header-inner { display: flex; align-items: center; justify-content: space-between; height: 68px; gap: 24px; }
.mc-brand { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 1.15rem; color: var(--mc-navy); white-space: nowrap; }
.mc-nav { display: flex; gap: 18px; align-items: center; list-style: none; margin: 0; padding: 0; }
.mc-nav a { color: #334155; font-size: 0.875rem; font-weight: 500; white-space: nowrap; }
.mc-nav a:hover { color: var(--mc-blue); }
.mc-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: 0.875rem; border: 1px solid transparent; transition: background 0.15s ease; cursor: pointer; }
.mc-btn-primary { background: var(--mc-blue); color: #fff; }
.mc-btn-primary:hover { background: var(--mc-blue-dark); }
.mc-btn-outline { background: transparent; border-color: var(--mc-border); color: var(--mc-navy); }
.mc-hero { position: relative; background: var(--mc-navy); color: #fff; padding: 96px 0; overflow: hidden; }
.mc-hero h1 { color: #fff; font-size: clamp(2rem, 4vw, 3.25rem); max-width: 720px; line-height: 1.15; }
.mc-hero p { color: #E2E8F0; max-width: 620px; font-size: 1.05rem; }
.mc-section { padding: 72px 0; }
.mc-section-alt { background: var(--mc-surface); }
.mc-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
.mc-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; }
.mc-card { background: #fff; border: 1px solid var(--mc-border); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
.mc-card-body { padding: 20px; }
.mc-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
.mc-table th, .mc-table td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--mc-border); font-size: 0.9rem; }
.mc-table th { width: 35%; color: var(--mc-navy); background: var(--mc-surface); }
.mc-footer { background: var(--mc-navy); color: #CBD5E1; padding: 64px 0 32px; }
.mc-footer a { color: #CBD5E1; }
.mc-footer a:hover { color: #fff; }
.mc-footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.3fr; gap: 32px; }
.mc-input { width: 100%; padding: 10px 12px; border: 1px solid #CBD5E1; border-radius: 6px; font-size: 0.95rem; }
@media (max-width: 1024px) { .mc-grid-3, .mc-footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mc-nav { display: none; } }
@media (max-width: 640px) { .mc-grid-3, .mc-grid-2, .mc-footer-grid { grid-template-columns: 1fr; } }
`
  );

  zip.file(
    'medcore-theme/assets/js/main.js',
    `document.addEventListener('DOMContentLoaded', function () {
  var forms = document.querySelectorAll('.mc-inquiry-form');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.mc-form-status');
      var fd = new FormData(form);
      fetch(window.medcoreData.ajaxUrl, { method: 'POST', body: fd })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (status) status.textContent = res.data && res.data.message ? res.data.message : 'Thank you. Your inquiry has been received.';
          if (res.success) form.reset();
        })
        .catch(function () {
          if (status) status.textContent = 'Submission failed. Please contact our office directly.';
        });
    });
  });
});
`
  );

  zip.file(
    'medcore-theme/functions.php',
    `<?php
if (!defined('ABSPATH')) exit;

function medcore_setup() {
  add_theme_support('title-tag');
  add_theme_support('post-thumbnails');
  add_theme_support('custom-logo');
  add_theme_support('html5', array('search-form', 'gallery', 'caption', 'style', 'script'));
  register_nav_menus(array(
    'primary' => __('Primary Navigation', 'medcore'),
    'footer_quick' => __('Footer Quick Links', 'medcore'),
  ));
}
add_action('after_setup_theme', 'medcore_setup');

function medcore_enqueue() {
  wp_enqueue_style('medcore-fonts', 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&family=Public+Sans:wght@400;500;600&display=swap', array(), null);
  wp_enqueue_style('medcore-theme', get_template_directory_uri() . '/assets/css/theme.css', array(), '1.0.0');
  wp_enqueue_script('medcore-main', get_template_directory_uri() . '/assets/js/main.js', array(), '1.0.0', true);
  wp_localize_script('medcore-main', 'medcoreData', array('ajaxUrl' => admin_url('admin-ajax.php')));
}
add_action('wp_enqueue_scripts', 'medcore_enqueue');

function medcore_seo_and_analytics() {
  $opts = get_option('medcore_settings', array());
  if (!empty($opts['gsc_code'])) {
    echo '<meta name="google-site-verification" content="' . esc_attr($opts['gsc_code']) . '" />' . "\\n";
  }
  if (!empty($opts['ga_id'])) {
    $ga = esc_js($opts['ga_id']);
    echo "<script async src=\\"https://www.googletagmanager.com/gtag/js?id={$ga}\\"></script>\\n";
    echo "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','{$ga}');</script>\\n";
  }
  if (is_singular('mc_product')) {
    $desc = get_post_meta(get_the_ID(), '_mc_seo_desc', true);
    if ($desc) echo '<meta name="description" content="' . esc_attr($desc) . '" />' . "\\n";
  }
}
add_action('wp_head', 'medcore_seo_and_analytics');

function medcore_opt($key, $default = '') {
  $opts = get_option('medcore_settings', array());
  return isset($opts[$key]) && $opts[$key] !== '' ? $opts[$key] : $default;
}
`
  );

  zip.file(
    'medcore-theme/header.php',
    `<?php if (!defined('ABSPATH')) exit; ?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="mc-header">
  <div class="mc-container mc-header-inner">
    <a class="mc-brand" href="<?php echo esc_url(home_url('/')); ?>">
      <?php if (has_custom_logo()) { the_custom_logo(); } else { echo esc_html(medcore_opt('company_name', get_bloginfo('name'))); } ?>
    </a>
    <nav aria-label="Primary">
      <?php
      wp_nav_menu(array(
        'theme_location' => 'primary',
        'container' => false,
        'menu_class' => 'mc-nav',
        'fallback_cb' => false,
      ));
      ?>
    </nav>
    <a class="mc-btn mc-btn-primary" href="<?php echo esc_url(home_url('/contact/')); ?>">Request a Quotation</a>
  </div>
</header>
`
  );

  zip.file(
    'medcore-theme/footer.php',
    `<?php if (!defined('ABSPATH')) exit; ?>
<footer class="mc-footer">
  <div class="mc-container mc-footer-grid">
    <div>
      <h3 style="color:#fff;margin-bottom:12px;"><?php echo esc_html(medcore_opt('company_name', get_bloginfo('name'))); ?></h3>
      <p style="font-size:0.9rem;"><?php echo esc_html(medcore_opt('short_profile', '${s.shortProfile.replace(/'/g, "\\'")}')); ?></p>
    </div>
    <div>
      <h4 style="color:#fff;">Quick Links</h4>
      <p><a href="<?php echo esc_url(home_url('/')); ?>">Home</a><br/>
      <a href="<?php echo esc_url(home_url('/products/')); ?>">Products</a><br/>
      <a href="<?php echo esc_url(home_url('/services/')); ?>">Services</a><br/>
      <a href="<?php echo esc_url(home_url('/brands/')); ?>">Brands &amp; Partners</a><br/>
      <a href="<?php echo esc_url(home_url('/contact/')); ?>">Contact Us</a></p>
    </div>
    <div>
      <h4 style="color:#fff;">Product Categories</h4>
      <p>
      <?php
      $cats = get_terms(array('taxonomy' => 'mc_product_cat', 'parent' => 0, 'hide_empty' => false));
      if (!is_wp_error($cats)) {
        foreach ($cats as $cat) {
          echo '<a href="' . esc_url(get_term_link($cat)) . '">' . esc_html($cat->name) . '</a><br/>';
        }
      }
      ?>
      </p>
    </div>
    <div>
      <h4 style="color:#fff;">Contact Information</h4>
      <p style="font-size:0.9rem;">
        <?php echo esc_html(medcore_opt('address', '${s.address.replace(/'/g, "\\'")}')); ?><br/>
        Tel: <?php echo esc_html(medcore_opt('phone', '${s.phone.replace(/'/g, "\\'")}')); ?><br/>
        WhatsApp: <?php echo esc_html(medcore_opt('whatsapp', '${s.whatsapp.replace(/'/g, "\\'")}')); ?><br/>
        Email: <?php echo esc_html(medcore_opt('email', '${s.email.replace(/'/g, "\\'")}')); ?>
      </p>
      <p style="font-size:0.85rem;">
        <a href="<?php echo esc_url(medcore_opt('facebook', '#')); ?>">Facebook</a> ·
        <a href="<?php echo esc_url(medcore_opt('linkedin', '#')); ?>">LinkedIn</a> ·
        <a href="<?php echo esc_url(medcore_opt('youtube', '#')); ?>">YouTube</a>
      </p>
    </div>
  </div>
  <div class="mc-container" style="border-top:1px solid rgba(255,255,255,0.12);margin-top:40px;padding-top:20px;font-size:0.8rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
    <span><?php echo esc_html(medcore_opt('copyright', '${s.copyrightText.replace(/'/g, "\\'")}')); ?></span>
    <span><a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>">Privacy Policy</a> · <a href="<?php echo esc_url(home_url('/terms-conditions/')); ?>">Terms &amp; Conditions</a></span>
  </div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
`
  );

  zip.file(
    'medcore-theme/front-page.php',
    `<?php get_header(); ?>
<section class="mc-hero">
  <div class="mc-container">
    <h1><?php echo esc_html(medcore_opt('company_name', get_bloginfo('name'))); ?> — Precision Medical Equipment Solutions</h1>
    <p><?php echo esc_html(medcore_opt('short_profile', '')); ?></p>
    <div style="display:flex;gap:12px;margin-top:24px;flex-wrap:wrap;">
      <a class="mc-btn mc-btn-primary" href="<?php echo esc_url(get_post_type_archive_link('mc_product')); ?>">Explore Products</a>
      <a class="mc-btn mc-btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.4);" href="<?php echo esc_url(home_url('/contact/')); ?>">Request a Quotation</a>
    </div>
  </div>
</section>

<section class="mc-section">
  <div class="mc-container">
    <h2>Featured Medical Equipment</h2>
    <div class="mc-grid-3">
      <?php
      $featured = new WP_Query(array('post_type' => 'mc_product', 'posts_per_page' => 6));
      while ($featured->have_posts()) : $featured->the_post();
      ?>
        <article class="mc-card">
          <?php if (has_post_thumbnail()) { the_post_thumbnail('medium_large', array('style' => 'width:100%;height:220px;object-fit:cover;')); } ?>
          <div class="mc-card-body">
            <h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
            <p style="font-size:0.9rem;color:#475569;"><?php echo esc_html(get_the_excerpt()); ?></p>
            <a class="mc-btn mc-btn-outline" href="<?php the_permalink(); ?>">View Details</a>
          </div>
        </article>
      <?php endwhile; wp_reset_postdata(); ?>
    </div>
  </div>
</section>

<section class="mc-section mc-section-alt">
  <div class="mc-container">
    <h2>Our Services</h2>
    <div class="mc-grid-3">
      <?php
      $svcs = new WP_Query(array('post_type' => 'mc_service', 'posts_per_page' => 8));
      while ($svcs->have_posts()) : $svcs->the_post();
      ?>
        <article class="mc-card">
          <div class="mc-card-body">
            <h3><?php the_title(); ?></h3>
            <p style="font-size:0.9rem;color:#475569;"><?php echo esc_html(get_the_excerpt()); ?></p>
            <a href="<?php echo esc_url(home_url('/contact/')); ?>">Inquire Now &rarr;</a>
          </div>
        </article>
      <?php endwhile; wp_reset_postdata(); ?>
    </div>
  </div>
</section>
<?php get_footer(); ?>
`
  );

  zip.file(
    'medcore-theme/archive-product.php',
    `<?php get_header(); ?>
<section class="mc-section">
  <div class="mc-container">
    <h1>Medical Equipment Catalog</h1>
    <form method="get" style="display:flex;gap:12px;margin-bottom:28px;flex-wrap:wrap;">
      <input class="mc-input" style="max-width:340px;" type="search" name="s" placeholder="Search equipment..." value="<?php echo esc_attr(get_search_query()); ?>" />
      <button class="mc-btn mc-btn-primary" type="submit">Search</button>
    </form>
    <div class="mc-grid-3">
      <?php if (have_posts()) : while (have_posts()) : the_post(); ?>
        <article class="mc-card">
          <?php if (has_post_thumbnail()) { the_post_thumbnail('medium_large', array('style' => 'width:100%;height:210px;object-fit:cover;')); } ?>
          <div class="mc-card-body">
            <div style="font-size:0.78rem;color:#64748B;margin-bottom:6px;">
              <?php echo esc_html(get_post_meta(get_the_ID(), '_mc_manufacturer', true)); ?>
            </div>
            <h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
            <p style="font-size:0.9rem;color:#475569;"><?php echo esc_html(get_the_excerpt()); ?></p>
            <a class="mc-btn mc-btn-outline" href="<?php the_permalink(); ?>">View Details</a>
          </div>
        </article>
      <?php endwhile; else: ?>
        <p>No products found. Add products in WordPress Admin &rarr; Products.</p>
      <?php endif; ?>
    </div>
  </div>
</section>
<?php get_footer(); ?>
`
  );

  zip.file(
    'medcore-theme/single-product.php',
    `<?php get_header(); while (have_posts()) : the_post();
  $pid = get_the_ID();
  $manufacturer = get_post_meta($pid, '_mc_manufacturer', true);
  $origin = get_post_meta($pid, '_mc_origin', true);
  $brochure = get_post_meta($pid, '_mc_brochure_url', true);
  $features = json_decode(get_post_meta($pid, '_mc_features_json', true) ?: '[]', true);
  $specs = json_decode(get_post_meta($pid, '_mc_specs_json', true) ?: '[]', true);
  $applications = json_decode(get_post_meta($pid, '_mc_applications_json', true) ?: '[]', true);
  $benefits = json_decode(get_post_meta($pid, '_mc_benefits_json', true) ?: '[]', true);
?>
<section class="mc-section">
  <div class="mc-container">
    <div class="mc-grid-2">
      <div>
        <?php if (has_post_thumbnail()) { the_post_thumbnail('large', array('style' => 'width:100%;border-radius:8px;border:1px solid #E2E8F0;')); } ?>
      </div>
      <div>
        <div style="font-size:0.85rem;color:#64748B;margin-bottom:8px;">
          <?php echo esc_html($manufacturer); ?> · <?php echo esc_html($origin); ?>
        </div>
        <h1><?php the_title(); ?></h1>
        <p><?php echo esc_html(get_the_excerpt()); ?></p>
        <div style="display:flex;gap:12px;margin:20px 0;flex-wrap:wrap;">
          <a class="mc-btn mc-btn-primary" href="#product-inquiry">Request a Quotation</a>
          <?php if ($brochure): ?>
            <a class="mc-btn mc-btn-outline" href="<?php echo esc_url($brochure); ?>" target="_blank" rel="noopener">Download Brochure (PDF)</a>
          <?php endif; ?>
        </div>
        <h3>Detailed Description</h3>
        <div><?php the_content(); ?></div>
      </div>
    </div>

    <?php if (!empty($specs)): ?>
      <h2 style="margin-top:48px;">Technical Specifications</h2>
      <table class="mc-table">
        <?php foreach ($specs as $row): ?>
          <tr><th><?php echo esc_html($row['label'] ?? ''); ?></th><td><?php echo esc_html($row['value'] ?? ''); ?></td></tr>
        <?php endforeach; ?>
      </table>
    <?php endif; ?>

    <div class="mc-grid-3" style="margin-top:40px;">
      <?php if (!empty($features)): ?>
        <div><h3>Key Features</h3><ul><?php foreach ($features as $f) echo '<li>' . esc_html($f) . '</li>'; ?></ul></div>
      <?php endif; ?>
      <?php if (!empty($applications)): ?>
        <div><h3>Applications</h3><ul><?php foreach ($applications as $a) echo '<li>' . esc_html($a) . '</li>'; ?></ul></div>
      <?php endif; ?>
      <?php if (!empty($benefits)): ?>
        <div><h3>Benefits</h3><ul><?php foreach ($benefits as $b) echo '<li>' . esc_html($b) . '</li>'; ?></ul></div>
      <?php endif; ?>
    </div>

    <div id="product-inquiry" style="margin-top:56px;padding:32px;background:#F6F8FB;border-radius:8px;border:1px solid #E2E8F0;">
      <h2>Product Inquiry &amp; Quotation Request</h2>
      <form class="mc-inquiry-form" method="post">
        <input type="hidden" name="action" value="medcore_submit_inquiry" />
        <input type="hidden" name="product_name" value="<?php the_title_attribute(); ?>" />
        <input type="text" name="website_hp" style="display:none;" tabindex="-1" autocomplete="off" />
        <?php wp_nonce_field('medcore_inquiry', 'medcore_nonce'); ?>
        <div class="mc-grid-2">
          <input class="mc-input" name="name" placeholder="Full Name" required />
          <input class="mc-input" name="organization" placeholder="Hospital / Organization" required />
          <input class="mc-input" name="phone" placeholder="Phone / WhatsApp" required />
          <input class="mc-input" type="email" name="email" placeholder="Official Email" required />
        </div>
        <textarea class="mc-input" style="margin-top:14px;" name="message" rows="4" placeholder="Quantity, site requirements, or tender timeline..." required></textarea>
        <button class="mc-btn mc-btn-primary" style="margin-top:14px;" type="submit">Submit Quotation Request</button>
        <p class="mc-form-status" style="margin-top:10px;font-weight:600;color:#146C43;"></p>
      </form>
    </div>
  </div>
</section>
<?php endwhile; get_footer(); ?>
`
  );

  zip.file(
    'medcore-theme/index.php',
    `<?php get_header(); ?>
<section class="mc-section">
  <div class="mc-container">
    <?php if (have_posts()) : while (have_posts()) : the_post(); ?>
      <article style="margin-bottom:40px;">
        <h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
        <div><?php the_excerpt(); ?></div>
      </article>
    <?php endwhile; endif; ?>
  </div>
</section>
<?php get_footer(); ?>
`
  );

  // 2. Custom Plugin (medcore-plugin/medcore-catalog.php)
  zip.file(
    'medcore-plugin/medcore-catalog.php',
    `<?php
/**
 * Plugin Name: Medcore Medical Catalog & CMS Manager
 * Description: Registers Custom Post Types for Products, Brands, Clients, Projects, Services, and Inquiries with meta boxes, settings page, and spam-protected AJAX inquiry handling.
 * Version: 1.0.0
 * Author: ${s.companyName}
 */
if (!defined('ABSPATH')) exit;

function medcore_register_cpts() {
  register_taxonomy('mc_product_cat', array('mc_product'), array(
    'label' => 'Product Categories',
    'hierarchical' => true,
    'show_in_rest' => true,
    'rewrite' => array('slug' => 'product-category'),
  ));

  $types = array(
    'mc_product' => array('Products', 'dashicons-products', 'products', true),
    'mc_service' => array('Services', 'dashicons-admin-tools', 'services', true),
    'mc_brand'   => array('Brands & Partners', 'dashicons-awards', 'brands', true),
    'mc_client'  => array('Our Clients', 'dashicons-building', 'clients', true),
    'mc_project' => array('Projects', 'dashicons-portfolio', 'projects', true),
    'mc_inquiry' => array('Inquiries', 'dashicons-email-alt', 'inquiries', false),
  );

  foreach ($types as $slug => $cfg) {
    register_post_type($slug, array(
      'labels' => array('name' => $cfg[0], 'singular_name' => $cfg[0]),
      'public' => $cfg[3],
      'show_ui' => true,
      'has_archive' => $cfg[3],
      'menu_icon' => $cfg[1],
      'rewrite' => array('slug' => $cfg[2]),
      'show_in_rest' => $cfg[3],
      'supports' => array('title', 'editor', 'excerpt', 'thumbnail'),
    ));
  }
}
add_action('init', 'medcore_register_cpts');

add_action('add_meta_boxes', function () {
  add_meta_box('mc_product_details', 'Product Details & Technical Specifications', function ($post) {
    wp_nonce_field('mc_save_product', 'mc_product_nonce');
    $fields = array(
      '_mc_manufacturer' => 'Manufacturer / Brand Name',
      '_mc_origin' => 'Country of Origin',
      '_mc_brochure_url' => 'Brochure PDF URL',
      '_mc_seo_title' => 'SEO Title',
      '_mc_seo_desc' => 'SEO Description',
    );
    foreach ($fields as $key => $label) {
      $val = get_post_meta($post->ID, $key, true);
      echo '<p><label><strong>' . esc_html($label) . '</strong></label><br/><input style="width:100%;" name="' . esc_attr($key) . '" value="' . esc_attr($val) . '" /></p>';
    }
    $jsonFields = array(
      '_mc_specs_json' => 'Technical Specifications JSON ([{"label":"...","value":"..."}])',
      '_mc_features_json' => 'Key Features JSON (["..."])',
      '_mc_applications_json' => 'Applications JSON (["..."])',
      '_mc_benefits_json' => 'Benefits JSON (["..."])',
    );
    foreach ($jsonFields as $key => $label) {
      $val = get_post_meta($post->ID, $key, true);
      echo '<p><label><strong>' . esc_html($label) . '</strong></label><br/><textarea style="width:100%;" rows="3" name="' . esc_attr($key) . '">' . esc_textarea($val) . '</textarea></p>';
    }
  }, 'mc_product');
});

add_action('save_post_mc_product', function ($post_id) {
  if (!isset($_POST['mc_product_nonce']) || !wp_verify_nonce($_POST['mc_product_nonce'], 'mc_save_product')) return;
  if (!current_user_can('edit_post', $post_id)) return;
  $keys = array('_mc_manufacturer','_mc_origin','_mc_brochure_url','_mc_seo_title','_mc_seo_desc','_mc_specs_json','_mc_features_json','_mc_applications_json','_mc_benefits_json');
  foreach ($keys as $k) {
    if (isset($_POST[$k])) {
      update_post_meta($post_id, $k, sanitize_textarea_field(wp_unslash($_POST[$k])));
    }
  }
});

add_action('admin_menu', function () {
  add_options_page('Medcore Company Settings', 'Medcore Settings', 'manage_options', 'medcore-settings', function () {
    if (!empty($_POST['mc_settings_submit']) && check_admin_referer('mc_save_settings')) {
      $opts = array();
      $allowed = array('company_name','short_profile','address','phone','whatsapp','email','facebook','linkedin','youtube','copyright','ga_id','gsc_code','maps_embed');
      foreach ($allowed as $f) {
        $opts[$f] = isset($_POST[$f]) ? sanitize_text_field(wp_unslash($_POST[$f])) : '';
      }
      update_option('medcore_settings', $opts);
      echo '<div class="updated"><p>Settings saved.</p></div>';
    }
    $o = get_option('medcore_settings', array());
    echo '<div class="wrap"><h1>Medcore Company, Contact, Footer &amp; SEO Settings</h1><form method="post">';
    wp_nonce_field('mc_save_settings');
    echo '<table class="form-table">';
    $labels = array(
      'company_name' => 'Company Name', 'short_profile' => 'Short Company Profile', 'address' => 'Office Address',
      'phone' => 'Telephone', 'whatsapp' => 'Mobile / WhatsApp', 'email' => 'Official Email',
      'maps_embed' => 'Google Maps Embed URL', 'facebook' => 'Facebook URL', 'linkedin' => 'LinkedIn URL',
      'youtube' => 'YouTube URL', 'copyright' => 'Copyright Text', 'ga_id' => 'Google Analytics Measurement ID',
      'gsc_code' => 'Google Search Console Verification Code'
    );
    foreach ($labels as $k => $l) {
      echo '<tr><th>' . esc_html($l) . '</th><td><input class="regular-text" style="width:420px;" name="' . esc_attr($k) . '" value="' . esc_attr($o[$k] ?? '') . '" /></td></tr>';
    }
    echo '</table><p><button class="button button-primary" name="mc_settings_submit" value="1">Save Settings</button></p></form></div>';
  });
});

function medcore_handle_inquiry() {
  if (!isset($_POST['medcore_nonce']) || !wp_verify_nonce($_POST['medcore_nonce'], 'medcore_inquiry')) {
    wp_send_json_error(array('message' => 'Invalid security token.'), 403);
  }
  if (!empty($_POST['website_hp'])) {
    wp_send_json_success(array('message' => 'Thank you.'));
  }
  $name = sanitize_text_field($_POST['name'] ?? '');
  $email = sanitize_email($_POST['email'] ?? '');
  $phone = sanitize_text_field($_POST['phone'] ?? '');
  $org = sanitize_text_field($_POST['organization'] ?? '');
  $product = sanitize_text_field($_POST['product_name'] ?? '');
  $msg = sanitize_textarea_field($_POST['message'] ?? '');
  if (!$name || !$email || !$msg) {
    wp_send_json_error(array('message' => 'Please complete all required fields.'), 400);
  }
  wp_insert_post(array(
    'post_type' => 'mc_inquiry',
    'post_status' => 'private',
    'post_title' => trim(($product ? "[{$product}] " : '') . $name . ' - ' . $org),
    'post_content' => "Email: {$email}\\nPhone: {$phone}\\nOrganization: {$org}\\nProduct: {$product}\\n\\n{$msg}",
  ));
  wp_send_json_success(array('message' => 'Thank you. Our team will respond promptly.'));
}
add_action('wp_ajax_medcore_submit_inquiry', 'medcore_handle_inquiry');
add_action('wp_ajax_nopriv_medcore_submit_inquiry', 'medcore_handle_inquiry');
`
  );

  // 3. WXR XML Export of live CMS content
  zip.file('import/medcore-content.wxr.xml', buildWxrXml(data));

  // 4. Full JSON Backup of current CMS data
  zip.file('import/medcore-cms-backup.json', JSON.stringify(data, null, 2));

  // 5. MySQL Schema Reference
  zip.file(
    'database/schema-reference.sql',
    `-- WordPress MySQL Custom Structure Reference for ${s.companyName}
-- WordPress natively stores all Custom Post Types (mc_product, mc_service, mc_brand,
-- mc_client, mc_project, mc_inquiry) inside wp_posts and wp_postmeta.
-- This reference documents the keys used by medcore-catalog.php:

-- wp_options key: 'medcore_settings' (serialized array of company contact, map, social, GA4, GSC)
-- wp_terms / wp_term_taxonomy: taxonomy = 'mc_product_cat' (hierarchical categories & subcategories)
-- wp_postmeta keys for mc_product:
--   _mc_manufacturer, _mc_origin, _mc_brochure_url, _mc_featured,
--   _mc_specs_json, _mc_features_json, _mc_applications_json, _mc_benefits_json,
--   _mc_seo_title, _mc_seo_desc
-- wp_postmeta keys for mc_service: _mc_scope_json
-- wp_postmeta keys for mc_brand:   _mc_country, _mc_website, _mc_categories_json
-- wp_postmeta keys for mc_client:  _mc_sector, _mc_city
-- wp_postmeta keys for mc_project: _mc_client, _mc_location, _mc_completion_date, _mc_equipment_json
`
  );

  // 6. cPanel Upload & Installation Instructions
  zip.file(
    'README-CPANEL-INSTALLATION.md',
    `# ${s.companyName} — WordPress & cPanel Installation Guide

## Contents of This Package
1. \`medcore-theme/\` — Complete custom WordPress theme
2. \`medcore-plugin/medcore-catalog.php\` — Custom Post Types, Taxonomies, Meta Boxes, Settings & Inquiry Handler
3. \`import/medcore-content.wxr.xml\` — WordPress XML Import file containing your current live catalog data
4. \`import/medcore-cms-backup.json\` — Full JSON backup
5. \`database/schema-reference.sql\` — WordPress database mapping reference

## Step 1: Install WordPress on cPanel Hosting
1. Log into your cPanel dashboard.
2. Open **MySQL Databases** and create a new database + user, assigning **ALL PRIVILEGES**.
3. Use **Softaculous** / **WordPress Manager** (or upload WordPress via File Manager) to install WordPress onto your domain with **HTTPS (SSL)** enabled.

## Step 2: Upload & Activate the Custom Theme
1. Zip the \`medcore-theme\` folder into \`medcore-theme.zip\`.
2. In WordPress Admin go to **Appearance → Themes → Add New → Upload Theme**.
3. Upload \`medcore-theme.zip\` and click **Activate**.

## Step 3: Upload & Activate the Custom Plugin
1. Zip the \`medcore-plugin\` folder into \`medcore-plugin.zip\`.
2. Go to **Plugins → Add New → Upload Plugin**, upload \`medcore-plugin.zip\`, and click **Activate**.
3. Go to **Settings → Permalinks**, select **Post name**, and click **Save Changes** for SEO-friendly URLs.

## Step 4: Import Your Live Catalog Content
1. In WordPress Admin go to **Tools → Import → WordPress → Install Now → Run Importer**.
2. Upload \`import/medcore-content.wxr.xml\` and assign posts to your admin user.

## Step 5: Configure Company Info, Maps, SEO & Analytics
1. Go to **Settings → Medcore Settings** to update Company Name, Address, Phone, WhatsApp, Email, Social Links, Google Analytics ID, and Search Console verification code.
2. Go to **Appearance → Menus** to assign the 9-item Primary Navigation Menu.
3. For XML Sitemap, WordPress provides \`/wp-sitemap.xml\` automatically (or install Yoast SEO / Rank Math).
4. For automated backups and spam protection, install UpdraftPlus and keep the built-in nonce + honeypot protection enabled.
`
  );

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
