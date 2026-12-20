import { trpc } from "@/lib/trpc";
import { money } from "@/lib/bookData";
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useState } from "react";

const PAGE_SIZE = 12;

type CustomerProduct = {
  externalId: string;
  name: string;
  description: string | null;
  category: string | null;
  subcategory: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  minimumOrderQuantity?: number;
  active: boolean;
  preorder: boolean;
  images: string[];
};

export default function CustomerCatalogue() {
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  const query = trpc.books.customerCatalogue.useQuery(
    { token },
    {
      enabled: Boolean(token),
      retry: false,
      refetchOnWindowFocus: true,
      refetchInterval: 60_000,
    }
  );
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [selectedProduct, setSelectedProduct] =
    useState<CustomerProduct | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const products = (query.data?.products ?? []) as CustomerProduct[];
  const pages = Array.from(
    { length: Math.ceil(products.length / PAGE_SIZE) },
    (_, index) => products.slice(index * PAGE_SIZE, index * PAGE_SIZE + PAGE_SIZE)
  );
  const safePage = Math.min(page, Math.max(pages.length - 1, 0));
  const currentProducts = pages[safePage] ?? [];
  const openProduct = (product: CustomerProduct) => {
    setSelectedProduct(product);
    setSelectedImage(0);
  };

  if (!token || query.error)
    return (
      <div className="customer-catalogue-error">
        <LockKeyhole size={24} />
        <h1>Catalogue link unavailable</h1>
        <p>
          This customer catalogue link is invalid or has been revoked. Please
          request a fresh link from Ushanga Chronicles.
        </p>
      </div>
    );
  if (query.isLoading)
    return (
      <div className="customer-catalogue-error">
        <LockKeyhole size={24} />
        <h1>Opening catalogue…</h1>
        <p>Loading the current Ushanga Chronicles collection.</p>
      </div>
    );

  return (
    <main
      className="customer-catalogue-screen"
      onContextMenu={event => event.preventDefault()}
    >
      <div className="customer-catalogue-topbar">
        <div>
          <div className="customer-brand">USHANGA CHRONICLES</div>
          <span>Private customer catalogue</span>
        </div>
        <div className="customer-catalogue-live">
          <LockKeyhole size={13} /> Live collection · {products.length} products
        </div>
      </div>
      <div className="customer-viewer">
        <div className="catalogue-viewer-bar">
          <span>
            <LockKeyhole size={13} /> Customer view · protected link
          </span>
          <span>
            Page {pages.length ? safePage + 1 : 0} of {pages.length || 0}
          </span>
        </div>
        <div className="customer-paper-stage">
          <div
            className="catalogue-paper customer-paper"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              marginBottom: `${(zoom - 1) * 760}px`,
            }}
          >
            <header className="catalogue-paper-header">
              <div>
                <div className="catalogue-paper-kicker">USHANGA CHRONICLES</div>
                <h3>Collection catalogue</h3>
                <p>Handcrafted pieces · Nairobi, Kenya</p>
              </div>
              <div className="catalogue-paper-stamp">
                CUSTOMER
                <br />
                VIEW
              </div>
            </header>
            <div className="catalogue-paper-rule" />
            <div className="catalogue-paper-meta">
              <span>Live collection</span>
              <span>
                Page {pages.length ? safePage + 1 : 0} of {pages.length || 0}
              </span>
            </div>
            <div className="catalogue-paper-grid">
              {currentProducts.map(product => (
                <article
                  className="catalogue-paper-product catalogue-product-clickable"
                  key={product.externalId}
                  role="button"
                  tabIndex={0}
                  onClick={() => openProduct(product)}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openProduct(product);
                    }
                  }}
                  aria-label={`View ${product.name}`}
                >
                  <div className="catalogue-paper-image">
                    {product.images[0] ? (
                      <img src={product.images[0]} alt="" draggable={false} />
                    ) : (
                      <span>{product.name.slice(0, 1).toUpperCase()}</span>
                    )}
                    <small>{product.active ? "AVAILABLE" : "HIDDEN"}</small>
                  </div>
                  <div className="catalogue-paper-product-copy">
                    <div className="catalogue-paper-category">
                      {product.category ?? "Uncategorised"}
                      {product.subcategory ? ` · ${product.subcategory}` : ""}
                    </div>
                    <h4>{product.name}</h4>
                    {product.description && <p>{product.description}</p>}
                    <div className="catalogue-paper-price">
                      <strong>{money(product.salePrice ?? product.price)}</strong>
                      {product.salePrice != null && product.price > product.salePrice && (
                        <del>{money(product.price)}</del>
                      )}
                      <span>
                        {product.preorder ? "Pre-order" : `${product.stock} in stock`}
                      </span>
                    </div>
                    <small className="catalogue-moq">
                      MOQ: {product.minimumOrderQuantity || 1} · View details
                    </small>
                  </div>
                </article>
              ))}
            </div>
            <footer className="catalogue-paper-footer">
              <span>One bead. A thousand stories.</span>
              <span>USHANGA CHRONICLES · CUSTOMER VIEW</span>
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
          <div className="customer-viewer-tools">
            <button
              className="viewer-icon-button"
              aria-label="Zoom out"
              onClick={() =>
                setZoom(value => Math.max(0.8, Number((value - 0.1).toFixed(1))))
              }
            >
              <ZoomOut size={14} />
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button
              className="viewer-icon-button"
              aria-label="Zoom in"
              onClick={() =>
                setZoom(value => Math.min(1.3, Number((value + 0.1).toFixed(1))))
              }
            >
              <ZoomIn size={14} />
            </button>
          </div>
          <button
            className="viewer-page-button"
            disabled={safePage >= pages.length - 1}
            onClick={() => setPage(value => Math.min(pages.length - 1, value + 1))}
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <p className="customer-catalogue-footer">
        Shared privately by Ushanga Chronicles · Please contact us for orders and availability.
      </p>
      {selectedProduct && (
        <div
          className="customer-product-overlay"
          role="presentation"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="customer-product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProduct.name}
            onClick={event => event.stopPropagation()}
          >
            <button
              className="customer-product-close"
              aria-label="Close product details"
              onClick={() => setSelectedProduct(null)}
            >
              <X size={18} />
            </button>
            <div className="customer-product-gallery">
              <div className="customer-product-main-image">
                {selectedProduct.images[selectedImage] ? (
                  <img
                    src={selectedProduct.images[selectedImage]}
                    alt={selectedProduct.name}
                  />
                ) : (
                  <span>{selectedProduct.name.slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              {selectedProduct.images.length > 1 && (
                <div className="customer-product-thumbnails">
                  {selectedProduct.images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      className={index === selectedImage ? "is-selected" : ""}
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img src={image} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="customer-product-details">
              <div className="catalogue-paper-category">
                {selectedProduct.category ?? "Uncategorised"}
                {selectedProduct.subcategory ? ` · ${selectedProduct.subcategory}` : ""}
              </div>
              <h2>{selectedProduct.name}</h2>
              <div className="customer-product-price">
                <strong>{money(selectedProduct.salePrice ?? selectedProduct.price)}</strong>
                {selectedProduct.salePrice != null && selectedProduct.price > selectedProduct.salePrice && (
                  <del>{money(selectedProduct.price)}</del>
                )}
              </div>
              <div className="customer-product-facts">
                <span>{selectedProduct.preorder ? "Pre-order" : `${selectedProduct.stock} in stock`}</span>
                <span>MOQ: {selectedProduct.minimumOrderQuantity || 1}</span>
              </div>
              <div className="customer-product-description">
                <h3>Description</h3>
                <p>{selectedProduct.description || "Details available on request."}</p>
              </div>
              <p className="customer-product-hint">
                Contact Ushanga Chronicles to place an order or ask about this piece.
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
