import type { CMSData, CollectionKey, InquiryItem, SiteSettings } from '../types/cms.ts';

export function safeHref(url?: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return '#';
}

export function cleanWhatsappUrl(raw?: string): string {
  if (!raw) return '#';
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '#';
  return `https://wa.me/${digits}`;
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

export async function fetchCMS(): Promise<CMSData> {
  const res = await fetch('/api/cms');
  if (!res.ok) throw new Error('Failed to load CMS data');
  return res.json();
}

export async function updateSettings(settings: Partial<SiteSettings>): Promise<CMSData> {
  const res = await fetch('/api/cms/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error('Failed to save settings');
  return res.json();
}

export async function replaceCollection<T>(collection: CollectionKey, items: T[]): Promise<CMSData> {
  const res = await fetch(`/api/cms/${collection}/replace`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(items),
  });
  if (!res.ok) throw new Error(`Failed to update ${collection}`);
  return res.json();
}

export async function createItem<T extends object>(
  collection: CollectionKey,
  item: T
): Promise<{ item: T & { id: string }; store: CMSData }> {
  const res = await fetch(`/api/cms/${collection}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error(`Failed to create item in ${collection}`);
  return res.json();
}

export async function updateItem<T extends object>(
  collection: CollectionKey,
  id: string,
  item: Partial<T>
): Promise<{ item: T & { id: string }; store: CMSData }> {
  const res = await fetch(`/api/cms/${collection}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error(`Failed to update item in ${collection}`);
  return res.json();
}

export async function deleteItem(collection: CollectionKey, id: string): Promise<{ store: CMSData }> {
  const res = await fetch(`/api/cms/${collection}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete item in ${collection}`);
  return res.json();
}

export async function submitInquiry(payload: {
  type: InquiryItem['type'];
  productId?: string;
  productName?: string;
  serviceName?: string;
  name: string;
  organization: string;
  phone: string;
  email: string;
  message: string;
  website_hp?: string;
}): Promise<{ ok: boolean }> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not submit inquiry.');
  return data;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryItem['status']
): Promise<{ store: CMSData }> {
  const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update inquiry status');
  return res.json();
}

export async function deleteInquiry(id: string): Promise<{ store: CMSData }> {
  const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete inquiry');
  return res.json();
}

export async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Image upload failed');
  return data.url;
}

export async function importBackupJson(json: CMSData): Promise<CMSData> {
  const res = await fetch('/api/import/json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(json),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Import failed');
  return data;
}

export async function resetCMSData(): Promise<CMSData> {
  const res = await fetch('/api/cms/reset', { method: 'POST' });
  if (!res.ok) throw new Error('Reset failed');
  return res.json();
}
