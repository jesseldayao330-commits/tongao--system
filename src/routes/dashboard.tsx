import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { getBills, getCustomers, getPayments, formatPHP } from "@/lib/billing-store";
import { Users, Receipt, Wallet, AlertCircle, Zap } from "lucide-react";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, bills: 0, revenue: 0, unpaid: 0, unpaidAmount: 0, kwh: 0 });

  useEffect(() => {
    (async () => {
      const [customers, bills, payments] = await Promise.all([getCustomers(), getBills(), getPayments()]);
      const revenue = payments.reduce((s, p) => s + Number(p.amount), 0);
      const unpaidBills = bills.filter((b) => b.status === "unpaid");
      const unpaidAmount = unpaidBills.reduce((s, b) => {
        const paid = payments.filter((p) => p.bill_id === b.id).reduce((x, p) => x + Number(p.amount), 0);
        return s + (Number(b.total) - paid);
      }, 0);
      const kwh = bills.reduce((s, b) => s + Number(b.consumption), 0);
      setStats({ customers: customers.length, bills: bills.length, revenue, unpaid: unpaidBills.length, unpaidAmount, kwh });
    })();
  }, []);

  const cards = [
    { label: "Total Residents", value: stats.customers, icon: Users },
    { label: "Bills Issued", value: stats.bills, icon: Receipt },
    { label: "Total kWh Consumed", value: `${stats.kwh.toLocaleString()} kWh`, icon: Zap },
    { label: "Total Revenue", value: formatPHP(stats.revenue), icon: Wallet },
  ];

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">Overview</div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Real-time view of your billing operations</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5 relative overflow-hidden border-2">
              <div className="absolute top-0 right-0 h-24 w-24 rounded-full blur-2xl opacity-20" style={{ background: "var(--primary)" }} />
              <div className="relative flex items-start justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{c.label}</div>
                  <div className="text-2xl font-bold mt-2">{c.value}</div>
                </div>
                <div className="h-10 w-10 rounded-lg flex items-center justify-center text-white shadow-glow" style={{ background: "var(--gradient-primary)" }}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6 mt-6 relative overflow-hidden border-2" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-circuit opacity-20" />
        <div className="relative text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-amber-300 font-bold">Outstanding Balance</div>
              <div className="text-4xl font-bold mt-2">{formatPHP(stats.unpaidAmount)}</div>
              <div className="text-sm text-white/70 mt-1">{stats.unpaid} unpaid bill{stats.unpaid === 1 ? "" : "s"}</div>
            </div>
            <AlertCircle className="h-16 w-16 text-amber-300/40" />
          </div>
        </div>
      </Card>

      <Card className="p-6 mt-6">
        <h2 className="font-semibold mb-2">Quick Start</h2>
        <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
          <li>Add residents in <b>Residents</b>.</li>
          <li>Record monthly meter readings — bills auto-generate.</li>
          <li>Track payments in <b>Payments</b>.</li>
          <li>View summaries and print monthly reports.</li>
        </ol>
      </Card>
    </AppShell>
  );
}
