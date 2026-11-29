import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  MediaAsset,
  ProductCatalogueVariant,
  ProductItem,
  WebsitePage,
  WebsiteProject,
} from '../../types/project';
import { generateProductArtwork } from '../../data/starterMedia';
import { createId } from '../../utils/id';

interface ProductCataloguePanelProps {
  project: WebsiteProject;
  activePage: WebsitePage;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
}

export const ProductCataloguePanel: React.FC<ProductCataloguePanelProps> = ({
  project,
  activePage,
  onUpdateProject,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () => Array.from(new Set(project.products.map((p) => p.category).filter(Boolean))),
    [project.products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...project.products]
      .sort((a, b) => a.order - b.order)
      .filter((p) => {
        if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
        if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
  }, [project.products, search, categoryFilter]);

  const catalogueSection = activePage.sections.find((s) => s.type === 'products');

  const addProduct = () => {
    const order = project.products.length;
    const item: ProductItem = {
      id: createId('prod'),
      name: `New Item ${order + 1}`,
      description: 'Concise item description highlighting key materials or specifications.',
      price: 49,
      currency: '$',
      category: categories[0] ?? 'General',
      labels: ['New'],
      featured: false,
      visible: true,
      image: generateProductArtwork({
        name: `New Item ${order + 1}`,
        category: categories[0] ?? 'General',
        surface: project.theme.colors.surface,
        accent: project.theme.colors.accent,
        ink: project.theme.colors.text,
        index: order,
      }),
      order,
      specs: '',
    };
    onUpdateProject((prev) => ({
      ...prev,
      products: [...prev.products, item],
    }));
    setEditingId(item.id);
  };

  const patchProduct = (id: string, patch: Partial<ProductItem>) => {
    onUpdateProject((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const duplicateProduct = (item: ProductItem) => {
    const copy: ProductItem = {
      ...item,
      id: createId('prod'),
      name: `${item.name} (Copy)`,
      order: project.products.length,
    };
    onUpdateProject((prev) => ({
      ...prev,
      products: [...prev.products, copy],
    }));
  };

  const deleteProduct = (id: string) => {
    onUpdateProject((prev) => ({
      ...prev,
      products: prev.products
        .filter((p) => p.id !== id)
        .map((p, idx) => ({ ...p, order: idx })),
    }));
    if (editingId === id) setEditingId(null);
  };

  const moveProduct = (id: string, delta: -1 | 1) => {
    const sorted = [...project.products].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((p) => p.id === id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= sorted.length) return;
    const [moved] = sorted.splice(idx, 1);
    sorted.splice(nextIdx, 0, moved);
    onUpdateProject((prev) => ({
      ...prev,
      products: sorted.map((p, i) => ({ ...p, order: i })),
    }));
  };

  const handleUploadImage = (productId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const asset: MediaAsset = {
        id: createId('med'),
        name: file.name,
        dataUrl,
        mimeType: file.type || 'image/png',
        category: 'upload',
        createdAt: new Date().toISOString(),
      };
      onUpdateProject((prev) => ({
        ...prev,
        mediaLibrary: [asset, ...prev.mediaLibrary],
        products: prev.products.map((p) => (p.id === productId ? { ...p, image: dataUrl } : p)),
      }));
    };
    reader.readAsDataURL(file);
  };

  const editingProduct = project.products.find((p) => p.id === editingId) ?? null;

  return (
    <div className="space-y-3 text-xs">
      <div
        className="rounded-lg border p-2.5 text-[11px]"
        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text-muted)' }}
      >
        Product & Showcase Catalogue — edits sync immediately to catalogue sections on your pages. (Showcase only; no checkout/payment processing.)
      </div>

      {/* Catalogue Layout Style */}
      {catalogueSection && (
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
            Catalogue Layout Style
          </label>
          <select
            value={catalogueSection.variant}
            onChange={(e) => {
              const variant = e.target.value as ProductCatalogueVariant;
              onUpdateProject((prev) => ({
                ...prev,
                pages: prev.pages.map((pg) =>
                  pg.id === activePage.id
                    ? {
                        ...pg,
                        sections: pg.sections.map((s) =>
                          s.id === catalogueSection.id ? { ...s, variant } : s
                        ),
                      }
                    : pg
                ),
              }));
            }}
            className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
          >
            <option value="grid">Grid Layout</option>
            <option value="list">List Layout</option>
            <option value="masonry">Masonry Layout</option>
            <option value="featured">Featured Product Layout</option>
            <option value="horizontal">Horizontal Display</option>
            <option value="category">Category-Based Catalogue</option>
          </select>
        </div>
      )}

      {/* Search & Add */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2" style={{ color: 'var(--app-text-subtle)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border py-1.5 pl-7 pr-2 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
          />
        </div>
        <button
          type="button"
          onClick={addProduct}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white"
          style={{ backgroundColor: 'var(--app-accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      {categories.length > 0 && (
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full rounded-lg border px-2.5 py-1 text-[11px]"
          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
        >
          <option value="all">All Categories ({project.products.length})</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      )}

      {/* Product list */}
      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
        {filteredProducts.map((prod) => {
          const isEditing = editingId === prod.id;
          return (
            <div
              key={prod.id}
              onClick={() => setEditingId(prod.id)}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2"
              style={{
                borderColor: isEditing ? 'var(--app-accent)' : 'var(--app-border)',
                backgroundColor: isEditing ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
              }}
            >
              <img src={prod.image} alt={prod.name} className="h-9 w-9 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-semibold">{prod.name}</div>
                <div className="text-[10px] tabular-nums" style={{ color: 'var(--app-text-muted)' }}>
                  {prod.currency}
                  {prod.price.toFixed(2)} · {prod.category}
                </div>
              </div>
              <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => moveProduct(prod.id, -1)} className="rounded p-0.5" title="Move up">
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => moveProduct(prod.id, 1)} className="rounded p-0.5" title="Move down">
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => patchProduct(prod.id, { featured: !prod.featured })}
                  className="rounded p-0.5"
                  style={{ color: prod.featured ? '#F59E0B' : 'var(--app-text-muted)' }}
                  title="Toggle featured"
                >
                  <Star className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => patchProduct(prod.id, { visible: !prod.visible })}
                  className="rounded p-0.5"
                  title={prod.visible ? 'Hide product' : 'Show product'}
                >
                  {prod.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </button>
                <button type="button" onClick={() => duplicateProduct(prod)} className="rounded p-0.5" title="Duplicate">
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(prod.id)}
                  className="rounded p-0.5"
                  style={{ color: 'var(--app-danger)' }}
                  title="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Editor for selected product */}
      {editingProduct && (
        <div
          className="space-y-2.5 rounded-lg border p-3"
          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold">Edit Product</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUploadImage(editingProduct.id, f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium"
              style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
            >
              <Upload className="h-3 w-3" />
              Change Image
            </button>
          </div>

          <input
            type="text"
            value={editingProduct.name}
            onChange={(e) => patchProduct(editingProduct.id, { name: e.target.value })}
            placeholder="Product name"
            className="w-full rounded border px-2 py-1 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
          />

          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="text"
              value={editingProduct.currency}
              onChange={(e) => patchProduct(editingProduct.id, { currency: e.target.value })}
              placeholder="$"
              className="rounded border px-2 py-1 text-[11px]"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
            />
            <input
              type="number"
              step="0.01"
              value={editingProduct.price}
              onChange={(e) => patchProduct(editingProduct.id, { price: Number(e.target.value) })}
              placeholder="Price"
              className="col-span-2 rounded border px-2 py-1 text-[11px] tabular-nums"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
            />
          </div>

          <input
            type="text"
            value={editingProduct.category}
            onChange={(e) => patchProduct(editingProduct.id, { category: e.target.value })}
            placeholder="Category"
            className="w-full rounded border px-2 py-1 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
          />

          <input
            type="text"
            value={editingProduct.specs ?? ''}
            onChange={(e) => patchProduct(editingProduct.id, { specs: e.target.value })}
            placeholder="Specifications (e.g., Sizes, Dimensions)"
            className="w-full rounded border px-2 py-1 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
          />

          <input
            type="text"
            value={editingProduct.labels.join(', ')}
            onChange={(e) =>
              patchProduct(editingProduct.id, {
                labels: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            placeholder="Labels (comma separated)"
            className="w-full rounded border px-2 py-1 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
          />

          <textarea
            rows={2}
            value={editingProduct.description}
            onChange={(e) => patchProduct(editingProduct.id, { description: e.target.value })}
            placeholder="Description"
            className="w-full rounded border px-2 py-1 text-[11px]"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
          />
        </div>
      )}
    </div>
  );
};
