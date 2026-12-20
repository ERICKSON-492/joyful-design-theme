import AppShell from "@/components/AppShell";
import { trpc } from "@/lib/trpc";
import { dateLabel, money } from "@/lib/bookData";
import { Download, Link2, Plus, RefreshCw, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

type StatusFilter = "all" | "paid" | "processing" | "pending" | "shipped" | "delivered" | "cancelled" | "failed";

function csvCell(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export default function Sales() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = trpc.books.storefront.useQuery(undefined, { enabled: admin, retry: false });
  const data = query.data;
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [sale, setSale] = useState({ productExternalId: "", quantity: "1", unitPrice: "", customerName: "", email: "", phone: "", note: "" });
  const recordSale = trpc.books.recordSale.useMutation({
    onSuccess: result => {
      setShowSaleForm(false);
      setSale({ productExternalId: "", quantity: "1", unitPrice: "", customerName: "", email: "", phone: "", note: "" });
      void query.refetch();
      window.alert(`Sale recorded for ${result.quantity} × ${result.productName}. Order ${result.orderId} was created.`);
    },
  });
  const orders = data?.orders ?? data?.recentOrders ?? [];
  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter(order => {
      const matchesSearch = !term || [order.externalId, order.customerName, order.customerEmail, order.customerPhone].some(value => String(value ?? "").toLowerCase().includes(term));
      const matchesStatus = status === "all" || String(order.status).toLowerCase() === status;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, status]);

  const exportOrders = () => {
    const header = ["Order ID", "Customer", "Email", "Phone", "Date", "Amount", "Status"];
    const rows = filteredOrders.map(order => [order.externalId, order.customerName, order.customerEmail, order.customerPhone, order.orderDate, order.totalAmount, order.status]);
    const blob = new Blob([[header, ...rows].map(row => row.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ushanga-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitSale = (event: FormEvent) => {
    event.preventDefault();
    recordSale.mutate({ ...sale, quantity: Number(sale.quantity), unitPrice: sale.unitPrice ? Number(sale.unitPrice) : undefined });
  };

  return <AppShell>
    <div className="page-intro"><div><div className="eyebrow">STORE RECORDS / LIVE ORDER LEDGER</div><h2>Follow the money from checkout.</h2><p>Orders are read directly from the Ushanga Chronicles Supabase database, with their source ID, customer, status, date, and total.</p></div><div className="intro-actions"><button className="secondary-button" onClick={exportOrders} disabled={!filteredOrders.length}><Download size={14} /> Export orders</button><button className="primary-button" onClick={() => setShowSaleForm(value => !value)}><Plus size={14} /> Record direct sale</button></div></div>
    {showSaleForm && <form className="card" onSubmit={submitSale} style={{ marginBottom: 16, padding: 18 }}><div className="card-header"><div><h3 className="card-title">Record a direct sale</h3><p className="card-subtitle">This creates a paid order in Supabase and reduces the product stock.</p></div><button type="button" className="secondary-button" onClick={() => setShowSaleForm(false)}><X size={14} /> Cancel</button></div><div className="filter-row" style={{ alignItems: "end" }}><label className="field" style={{ flex: 2 }}><span>Product</span><select className="filter-select" required value={sale.productExternalId} onChange={event => setSale(value => ({ ...value, productExternalId: event.target.value }))}><option value="">Select product</option>{data?.products?.filter(product => product.active).map(product => <option key={product.externalId} value={product.externalId}>{product.name} · {product.stock} in stock</option>)}</select></label><label className="field"><span>Quantity</span><input type="number" min="1" step="1" required value={sale.quantity} onChange={event => setSale(value => ({ ...value, quantity: event.target.value }))} /></label><label className="field"><span>Unit price (KES)</span><input type="number" min="0" step="0.01" required value={sale.unitPrice} onChange={event => setSale(value => ({ ...value, unitPrice: event.target.value }))} /></label></div><div className="filter-row"><label className="field"><span>Customer name</span><input value={sale.customerName} onChange={event => setSale(value => ({ ...value, customerName: event.target.value }))} placeholder="Walk-in customer" /></label><label className="field"><span>Email</span><input type="email" value={sale.email} onChange={event => setSale(value => ({ ...value, email: event.target.value }))} /></label><label className="field"><span>Phone</span><input value={sale.phone} onChange={event => setSale(value => ({ ...value, phone: event.target.value }))} /></label><label className="field"><span>Note</span><input value={sale.note} onChange={event => setSale(value => ({ ...value, note: event.target.value }))} placeholder="Optional" /></label></div>{recordSale.error && <div className="data-note" style={{ marginTop: 10 }}>{recordSale.error.message}</div>}<button className="primary-button" type="submit" disabled={recordSale.isPending || !data?.products?.length}>{recordSale.isPending ? "Recording…" : "Save direct sale"}</button></form>}
    {!admin && <div className="data-note" style={{ marginBottom: 16 }}>Sign in as an admin to read live storefront orders.</div>}
    {data?.error && <div className="data-note" style={{ marginBottom: 16 }}>Storefront read error: {data.error}</div>}
    <div className="filter-row"><div className="text-input" style={{ display: "flex", gap: 8, alignItems: "center" }}><Search size={15} color="#927b5d" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order ID or customer" style={{ border: 0, outline: 0, background: "transparent", width: "100%" }} /></div><select className="filter-select" value={status} onChange={event => setStatus(event.target.value as StatusFilter)}><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="failed">Failed</option></select><span className="data-note">{filteredOrders.length} of {orders.length} orders</span></div>
    <div className="card table-card"><div className="card-header"><div><h3 className="card-title">Orders received</h3><p className="card-subtitle">{data?.orderCount ?? 0} live order records from the storefront database.</p></div><span className="stamp">SUPABASE LIVE</span></div><div className="table-scroll"><table className="table"><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment</th><th>Source</th></tr></thead><tbody>{filteredOrders.length ? filteredOrders.map(order => <tr key={order.externalId}><td><strong>{order.externalId}</strong></td><td>{order.customerName ?? order.customerEmail ?? "—"}</td><td>{dateLabel(order.orderDate)}</td><td><strong>{money(order.totalAmount)}</strong></td><td><span className={`status-chip ${order.status === "paid" || order.status === "delivered" ? "paid" : "pending"}`}>{order.status}</span></td><td><span className="price-history"><Link2 size={13} /> Supabase</span></td></tr>) : <tr><td colSpan={6}><div className="empty-lock"><strong>{query.isLoading ? "Loading storefront orders…" : "No matching storefront orders."}</strong><br />Sales and orders are connected to the main Supabase orders table.</div></td></tr>}</tbody></table></div></div>
  </AppShell>;
}
