import AppShell from "@/components/AppShell";
import { trpc } from "@/lib/trpc";
import { money } from "@/lib/bookData";
import {
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Edit3,
  LockKeyhole,
  Maximize2,
  RefreshCw,
  Search,
  ShieldAlert,
  Upload,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useMemo, useState } from "react";
import { booksApiPath, booksPath } from "@/paths";
import { getStorefrontAccessToken } from "@/storefrontAuth";

const PAGE_SIZE = 12;
const copyText = async (text: string) => {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Use the legacy fallback below. */
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  return copied;
};

type Product = {
  externalId: string;
  name: string;
  description: string | null;
  category: string | null;
  subcategory: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  minimumOrderQuantity: number;
  active: boolean;
  preorder: boolean;
  images: string[];
};
type Form = {
  name: string;
  description: string;
  category: string;
  subcategory: string;
  price: string;
  salePrice: string;
  stock: string;
  minimumOrderQuantity: string;
  active: boolean;
  preorder: boolean;
  images: string;
};
const formFrom = (product: Product): Form => ({
  name: product.name,
  description: product.description ?? "",
  category: product.category ?? "",
  subcategory: product.subcategory ?? "",
  price: String(product.price),
  salePrice: product.salePrice == null ? "" : String(product.salePrice),
  stock: String(product.stock),
  minimumOrderQuantity: String(product.minimumOrderQuantity || 1),
  active: product.active,
  preorder: product.preorder,
  images: product.images.join("\n"),
});

export default function Catalogue() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = trpc.books.catalogue.useQuery(undefined, {
    enabled: admin,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });
  const shareQuery = trpc.books.catalogueShare.useQuery(undefined, {
    enabled: admin,
    retry: false,
  });
  const updateProduct = trpc.books.updateProduct.useMutation({
    onSuccess: () => {
      setEditing(null);
      query.refetch();
    },
  });
  const createProduct = trpc.books.createProduct.useMutation({
    onSuccess: () => {
      setCreating(false);
      setForm(null);
      query.refetch();
    },
  });
  const deleteProduct = trpc.books.deleteProduct.useMutation({
    onSuccess: () => {
      setEditing(null);
      setForm(null);
      query.refetch();
    },
  });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [copyError, setCopyError] = useState("");
  const [uploading, setUploading] = useState(false);
  const products = (query.data?.products ?? []) as Product[];
  const categories = useMemo(
    () => [
      "All categories",
      ...Array.from(
        new Set(
          products.map(p => p.category).filter((v): v is string => Boolean(v))
        )
      ),
    ],
    [products]
  );
  const productCategories = categories.filter(item => item !== "All categories");
  const subcategories = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .filter(product => !form?.category || product.category === form.category)
            .map(product => product.subcategory)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [products, form?.category]
  );
  const filtered = products.filter(product => {
    const term = search.trim().toLowerCase();
    return (
      (!term ||
        [
          product.name,
          product.category,
          product.subcategory,
          product.description,
        ].some(value => value?.toLowerCase().includes(term))) &&
      (category === "All categories" || product.category === category)
    );
  });
  const pages = Array.from(
    { length: Math.ceil(filtered.length / PAGE_SIZE) },
    (_, index) =>
      filtered.slice(index * PAGE_SIZE, index * PAGE_SIZE + PAGE_SIZE)
  );
  const safePage = Math.min(page, Math.max(pages.length - 1, 0));
  const currentProducts = pages[safePage] ?? [];
  const flash = (message: string) => {
    setCopied(message);
    window.setTimeout(() => setCopied(""), 2200);
  };
  const copyLink = async () => {
    setCopyError("");
    if (await copyText(window.location.href)) flash("Admin link copied");
    else
      setCopyError(
        "Clipboard access was blocked. Copy the address from your browser instead."
      );
  };
  const copyCustomerLink = async () => {
    setCopyError("");
    try {
      const token =
        shareQuery.data?.token ?? (await shareQuery.refetch()).data?.token;
      if (!token)
        throw new Error("The customer-link token could not be generated.");
      const requestedOrigin = new URLSearchParams(window.location.search).get(
        "shareOrigin"
      );
      let origin = window.location.origin;
      if (requestedOrigin) {
        const parsed = new URL(requestedOrigin);
        if (parsed.protocol === "https:" || parsed.hostname === "localhost")
          origin = parsed.origin;
      }
      const ok = await copyText(
        `${origin}${booksPath("catalogue/view")}?token=${encodeURIComponent(token)}`
      );
      if (!ok)
        throw new Error(
          "Clipboard access was blocked. Allow clipboard access or copy the link manually."
        );
      flash("Customer link copied");
    } catch (error) {
      setCopyError(
        error instanceof Error
          ? error.message
          : "Could not create the customer link."
      );
    }
  };
  const openEditor = (product: Product) => {
    setCreating(false);
    setEditing(product);
    setForm(formFrom(product));
  };
  const openNewProduct = () => {
    setEditing(null);
    setCreating(true);
    setForm({
      name: "",
      description: "",
      category: "",
      subcategory: "",
      price: "0",
      salePrice: "",
      stock: "0",
      minimumOrderQuantity: "1",
      active: true,
      preorder: false,
      images: "",
    });
  };
  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const token = getStorefrontAccessToken();
      if (!token)
        throw new Error(
          "Your admin session is not ready. Sign in again and retry."
        );
      const formData = new FormData();
      formData.append("file", file, file.name);
      const signedResponse = await fetch(
        `${booksApiPath("trpc")}/books.catalogueUploadFile`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${token}` },
          body: formData,
        }
      );
      const signedBody = await signedResponse.json();
      const uploadResult = Array.isArray(signedBody) ? signedBody[0] : signedBody;
      const upload = uploadResult?.result?.data?.json;
      if (!signedResponse.ok || !upload?.publicUrl)
        throw new Error(
          uploadResult?.error?.json?.message ||
            uploadResult?.error?.message ||
            "Could not prepare the R2 upload"
        );
      setForm(current =>
        current
          ? {
              ...current,
              images: current.images
                ? `${current.images}\n${upload.publicUrl}`
                : upload.publicUrl,
            }
          : current
      );
    } catch (error) {
      setCopyError(
        error instanceof Error ? error.message : "Image upload failed"
      );
    } finally {
      setUploading(false);
    }
  };
  const saveProduct = (event: React.FormEvent) => {
    event.preventDefault();
    if ((!editing && !creating) || !form) return;
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      subcategory: form.subcategory.trim() || null,
      price: Number(form.price) || 0,
      salePrice: form.salePrice.trim() ? Number(form.salePrice) : null,
      stock: Number(form.stock) || 0,
      minimumOrderQuantity: Math.max(
        1,
        Math.floor(Number(form.minimumOrderQuantity) || 1)
      ),
      active: form.active,
      preorder: form.preorder,
      images: form.images
        .split("\n")
        .map(v => v.trim())
        .filter(Boolean),
    };
    if (creating) createProduct.mutate(payload);
    else if (editing)
      updateProduct.mutate({ ...payload, externalId: editing.externalId });
  };
  const removeProduct = () => {
    if (!editing) return;
    if (
      !window.confirm(
        `Delete “${editing.name}” permanently? This cannot be undone.`
      )
    )
      return;
    deleteProduct.mutate({ externalId: editing.externalId });
  };
  const field = (key: keyof Form, value: string | boolean) =>
    setForm(current => (current ? { ...current, [key]: value } : current));

  return (
    <AppShell>
      <div
        className="catalogue-protected"
        onContextMenu={event => event.preventDefault()}
      >
        <div className="catalogue-heading">
          <div>
            <div className="eyebrow">PRIVATE CATALOGUE / DOCUMENT VIEWER</div>
            <h2>Ushanga Chronicles collection.</h2>
            <p>
              Live storefront catalogue presented as a protected, paper-style
              document.
            </p>
          </div>
          <div className="catalogue-heading-actions">
            <button
              className="secondary-button"
              onClick={() => query.refetch()}
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button className="secondary-button" onClick={copyCustomerLink}>
              <Clipboard size={14} />{" "}
              {copied === "Customer link copied"
                ? copied
                : "Copy customer link"}
            </button>
            <button className="primary-button" onClick={copyLink}>
              <Clipboard size={14} />{" "}
              {copied === "Admin link copied" ? copied : "Copy admin link"}
            </button>
            {admin && (
              <button className="primary-button" onClick={openNewProduct}>
                <Upload size={14} /> Add product
              </button>
            )}
          </div>
        </div>
        <div className="catalogue-security-note">
          <ShieldAlert size={16} />
          <span>
            <strong>Private admin document.</strong> Edit the live storefront
            product details below. Customer links remain read-only.
          </span>
        </div>
        {!admin && (
          <div className="data-note" style={{ marginBottom: 16 }}>
            <LockKeyhole size={14} /> This catalogue is restricted to admin
            accounts. Use <strong>Admin sign in</strong> above before creating
            or editing products.
          </div>
        )}
        {copyError && (
          <div className="data-note" style={{ marginBottom: 16 }}>
            {copyError}
          </div>
        )}
        {query.error && (
          <div className="data-note" style={{ marginBottom: 16 }}>
            Catalogue error: {query.error.message}
          </div>
        )}
        {admin && (
          <>
            <div className="catalogue-controls">
              <div className="catalogue-control-group">
                <div className="text-input catalogue-search">
                  <Search size={14} color="#b9a98f" />
                  <input
                    aria-label="Search catalogue"
                    value={search}
                    onChange={event => {
                      setSearch(event.target.value);
                      setPage(0);
                    }}
                    placeholder="Search products"
                  />
                </div>
                <select
                  className="filter-select"
                  value={category}
                  onChange={event => {
                    setCategory(event.target.value);
                    setPage(0);
                  }}
                >
                  {categories.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className="catalogue-view-controls">
                <button
                  className="viewer-icon-button"
                  aria-label="Zoom out"
                  onClick={() =>
                    setZoom(value =>
                      Math.max(0.8, Number((value - 0.1).toFixed(1)))
                    )
                  }
                >
                  <ZoomOut size={15} />
                </button>
                <span>{Math.round(zoom * 100)}%</span>
                <button
                  className="viewer-icon-button"
                  aria-label="Zoom in"
                  onClick={() =>
                    setZoom(value =>
                      Math.min(1.3, Number((value + 0.1).toFixed(1)))
                    )
                  }
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  className="viewer-icon-button"
                  aria-label="Reset zoom"
                  onClick={() => setZoom(1)}
                >
                  <Maximize2 size={14} />
                </button>
              </div>
            </div>
            <div className="catalogue-viewer">
              <div className="catalogue-viewer-bar">
                <span>
                  <LockKeyhole size={13} /> Ushanga Chronicles · Private
                  catalogue
                </span>
                <span>{filtered.length} products · live source</span>
              </div>
              <div className="catalogue-paper-stage">
                <div
                  className="catalogue-paper"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "top center",
                    marginBottom: `${(zoom - 1) * 760}px`,
                  }}
                >
                  <header className="catalogue-paper-header">
                    <div>
                      <div className="catalogue-paper-kicker">
                        USHANGA CHRONICLES
                      </div>
                      <h3>Collection catalogue</h3>
                      <p>Handcrafted pieces · Nairobi, Kenya</p>
                    </div>
                    <div className="catalogue-paper-stamp">
                      ADMIN
                      <br />
                      COPY
                    </div>
                  </header>
                  <div className="catalogue-paper-rule" />
                  <div className="catalogue-paper-meta">
                    <span>
                      Live edition ·{" "}
                      {new Date().toLocaleDateString("en-KE", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    <span>
                      Page {pages.length ? safePage + 1 : 0} of{" "}
                      {pages.length || 0}
                    </span>
                  </div>
                  <div className="catalogue-paper-grid">
                    {currentProducts.length ? (
                      currentProducts.map(product => (
                        <article
                          className="catalogue-paper-product"
                          key={product.externalId}
                        >
                          <div className="catalogue-paper-image">
                            {product.images[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                draggable={false}
                                onError={event => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <span>
                                {product.name.slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <small>
                              {product.active ? "AVAILABLE" : "HIDDEN"}
                            </small>
                          </div>
                          <div className="catalogue-paper-product-copy">
                            <div className="catalogue-paper-category">
                              {product.category ?? "Uncategorised"}
                              {product.subcategory
                                ? ` · ${product.subcategory}`
                                : ""}
                            </div>
                            <h4>{product.name}</h4>
                            {product.description && (
                              <p>{product.description}</p>
                            )}
                            <div className="catalogue-paper-price">
                              <strong>
                                {money(product.salePrice ?? product.price)}
                              </strong>
                              {product.salePrice != null &&
                                product.price > product.salePrice && (
                                  <del>{money(product.price)}</del>
                                )}
                              <span>
                                {product.preorder
                                  ? "Pre-order"
                                  : `${product.stock} in stock`}
                              </span>
                            </div>
                            <small className="catalogue-moq">
                              MOQ: {product.minimumOrderQuantity || 1}
                            </small>
                            <button
                              className="secondary-button"
                              onClick={() => openEditor(product)}
                            >
                              <Edit3 size={13} /> Edit product
                            </button>
                          </div>
                        </article>
                      ))
                    ) : (
                      <div className="catalogue-paper-empty">
                        <strong>No matching products</strong>
                        <br />
                        Upload products in the storefront or clear the filters.
                      </div>
                    )}
                  </div>
                  <footer className="catalogue-paper-footer">
                    <span>One bead. A thousand stories.</span>
                    <span>USHANGA BOOKS · ADMIN COPY · LIVE</span>
                  </footer>
                </div>
              </div>
              <div className="catalogue-viewer-bar catalogue-viewer-footer">
                <button
                  className="viewer-page-button"
                  disabled={safePage <= 0}
                  onClick={() => setPage(value => Math.max(0, value - 1))}
                >
                  <ChevronLeft size={15} /> Previous
                </button>
                <span>
                  Page {pages.length ? safePage + 1 : 0} / {pages.length || 0}
                </span>
                <button
                  className="viewer-page-button"
                  disabled={safePage >= pages.length - 1}
                  onClick={() =>
                    setPage(value => Math.min(pages.length - 1, value + 1))
                  }
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
        {(editing || creating) && form && (
          <div className="catalogue-edit-overlay">
            <form className="catalogue-edit-modal" onSubmit={saveProduct}>
              <div className="catalogue-edit-header">
                <div>
                  <div className="eyebrow">
                    {creating ? "ADD LIVE PRODUCT" : "EDIT LIVE PRODUCT"}
                  </div>
                  <h3>{creating ? "New catalogue product" : editing?.name}</h3>
                </div>
                <button
                  type="button"
                  className="viewer-icon-button"
                  onClick={() => {
                    setEditing(null);
                    setCreating(false);
                  }}
                  aria-label="Close editor"
                >
                  <X size={16} />
                </button>
              </div>
              <label>
                Name
                <input
                  value={form.name}
                  onChange={event => field("name", event.target.value)}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  aria-label="Product description"
                  value={form.description}
                  onChange={event => field("description", event.target.value)}
                  rows={8}
                  placeholder="Paste the complete product description here…"
                  spellCheck
                />
              </label>
              <div className="catalogue-edit-two">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={event => field("category", event.target.value)}
                  >
                    <option value="">Select category</option>
                    {productCategories.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Subcategory
                  <select
                    value={form.subcategory}
                    onChange={event => field("subcategory", event.target.value)}
                  >
                    <option value="">Select subcategory</option>
                    {Array.from(new Set([...subcategories, form.subcategory].filter(Boolean))).map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="catalogue-edit-two">
                <label>
                  Price
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={event => field("price", event.target.value)}
                    required
                  />
                </label>
                <label>
                  Sale price
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.salePrice}
                    onChange={event => field("salePrice", event.target.value)}
                    placeholder="None"
                  />
                </label>
              </div>
              <div className="catalogue-edit-two">
                <label>
                  Stock
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={event => field("stock", event.target.value)}
                    required
                  />
                </label>
                <label>
                  Minimum order quantity
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.minimumOrderQuantity}
                    onChange={event =>
                      field("minimumOrderQuantity", event.target.value)
                    }
                    required
                  />
                </label>
              </div>
              <div className="catalogue-edit-two">
                <label className="catalogue-check">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={event => field("active", event.target.checked)}
                  />{" "}
                  Active on storefront
                </label>
              </div>
              <label className="catalogue-check">
                <input
                  type="checkbox"
                  checked={form.preorder}
                  onChange={event => field("preorder", event.target.checked)}
                />{" "}
                Pre-order
              </label>
              <label>
                Image URLs{" "}
                <span className="muted">one Cloudflare R2 URL per line</span>
                <textarea
                  value={form.images}
                  onChange={event => field("images", event.target.value)}
                  rows={4}
                  placeholder="https://media.ushangachronicles.com/..."
                />
                <span className="catalogue-upload-row">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (file) void uploadImage(file);
                      event.currentTarget.value = "";
                    }}
                  />
                  {uploading && (
                    <span className="muted">
                      <Loader2 size={13} className="catalogue-spin" /> Uploading
                      to Cloudflare R2…
                    </span>
                  )}
                </span>
              </label>
              {(updateProduct.error || createProduct.error || deleteProduct.error) && (
                <div className="data-note">
                  Save failed:{" "}
                  {(
                    updateProduct.error ||
                    createProduct.error ||
                    deleteProduct.error
                  )?.message}
                </div>
              )}
              <div className="catalogue-edit-actions">
                {editing && (
                  <button
                    type="button"
                    className="secondary-button"
                    style={{ color: "#a33d2f", borderColor: "#d7a59e" }}
                    onClick={removeProduct}
                    disabled={deleteProduct.isPending}
                  >
                    {deleteProduct.isPending ? "Deleting…" : "Delete product"}
                  </button>
                )}
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setEditing(null);
                    setCreating(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    updateProduct.isPending ||
                    createProduct.isPending ||
                    deleteProduct.isPending ||
                    uploading
                  }
                >
                  {updateProduct.isPending || createProduct.isPending
                    ? "Saving…"
                    : creating
                      ? "Add product"
                      : "Save product"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
