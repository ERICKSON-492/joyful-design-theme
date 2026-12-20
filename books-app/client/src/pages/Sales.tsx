import AppShell from "@/components/AppShell";
import { trpc } from "@/lib/trpc";
import { dateLabel, money } from "@/lib/bookData";
import { Download, Link2, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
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

  return <AppShell>
    <div className="page-intro"><div><div className="eyebrow">STORE RECORDS / LIVE ORDER LEDGER</div><h2>Follow the money from checkout.</h2><p>Orders are read directly from the Ushanga Chronicles Supabase database, with their source ID, customer, status, date, and total.</p></div><div className="intro-actions"><button className="secondary-button" onClick={exportOrders} disabled={!filteredOrders.length}><Download size={14} /> Export orders</button><button className="primary-button" onClick={() => void query.refetch()} disabled={query.isFetching}><RefreshCw size={14} className={query.isFetching ? "animate-spin" : ""} /> Refresh orders</button></div></div>
    {!admin && <div className="data-note" style={{ marginBottom: 16 }}>Sign in as an admin to read live storefront orders.</div>}
    {data?.error && <div className="data-note" style={{ marginBottom: 16 }}>Storefront read error: {data.error}</div>}
    <div className="filter-row"><div className="text-input" style={{ display: "flex", gap: 8, alignItems: "center" }}><Search size={15} color="#927b5d" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order ID or customer" style={{ border: 0, outline: 0, background: "transparent", width: "100%" }} /></div><select className="filter-select" value={status} onChange={event => setStatus(event.target.value as StatusFilter)}><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="failed">Failed</option></select><span className="data-note">{filteredOrders.length} of {orders.length} orders</span></div>
    <div className="card table-card"><div className="card-header"><div><h3 className="card-title">Orders received</h3><p className="card-subtitle">{data?.orderCount ?? 0} live order records from the storefront database.</p></div><span className="stamp">SUPABASE LIVE</span></div><div className="table-scroll"><table className="table"><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment</th><th>Source</th></tr></thead><tbody>{filteredOrders.length ? filteredOrders.map(order => <tr key={order.externalId}><td><strong>{order.externalId}</strong></td><td>{order.customerName ?? order.customerEmail ?? "—"}</td><td>{dateLabel(order.orderDate)}</td><td><strong>{money(order.totalAmount)}</strong></td><td><span className={`status-chip ${order.status === "paid" || order.status === "delivered" ? "paid" : "pending"}`}>{order.status}</span></td><td><span className="price-history"><Link2 size={13} /> Supabase</span></td></tr>) : <tr><td colSpan={6}><div className="empty-lock"><strong>{query.isLoading ? "Loading storefront orders…" : "No matching storefront orders."}</strong><br />Sales and orders are connected to the main Supabase orders table.</div></td></tr>}</tbody></table></div></div>
  </AppShell>;
}
