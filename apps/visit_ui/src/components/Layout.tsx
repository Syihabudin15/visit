import { useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Building2,
  CalendarCheck,
  Database,
  Globe2,
  Handshake,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { IMenuItem } from "@visitapp/shared-types";
import { useAuth } from "../contexts/AuthContext";
import { brand, appMenu, findMenuItem } from "../config/app";
import { request } from "../lib/api";
import { initials } from "../lib/format";
import { cn } from "./ui";

const icons: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  calendar: CalendarCheck,
  "map-pin": MapPin,
  chart: BarChart3,
  database: Database,
  shield: ShieldCheck,
  globe: Globe2,
  building: Building2,
  handshake: Handshake,
  wallet: Wallet,
  users: Users,
};

const iconFor = (name: string, size = 18) => {
  const Icon = icons[name] ?? LayoutDashboard;
  return <Icon size={size} strokeWidth={1.9} />;
};

export default function Layout() {
  const { user, hasAccess, clearSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const activeItem = findMenuItem(location.pathname);
  const title = activeItem?.label ?? "Dashboard";

  const menu = useMemo(() => {
    const canSee = (item: IMenuItem): boolean => {
      if (item.children?.length) {
        return item.children.some(canSee);
      }
      if (item.path.startsWith("/master")) {
        return hasAccess(item.path, item.access[0]);
      }
      return true;
    };
    return appMenu.filter(canSee);
  }, [hasAccess]);

  const logout = async () => {
    try {
      await request("/api/auth", { method: "DELETE" });
    } catch {
      // Abaikan kegagalan jaringan; sesi lokal tetap dibersihkan.
    }
    clearSession();
    navigate("/", { replace: true });
  };

  const renderMenu = (items: IMenuItem[], nested = false) =>
    items.map((item) =>
      item.children?.length ? (
        <div key={item.key} className="pt-2">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {item.label}
          </p>
          <div className="space-y-1">{renderMenu(item.children, true)}</div>
        </div>
      ) : (
        <NavLink
          key={item.key}
          to={item.path}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition",
              nested && "pl-4",
              isActive
                ? "bg-[var(--brand-primary,#0f766e)] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )
          }
        >
          {iconFor(item.icon)}
          <span className="truncate">{item.label}</span>
        </NavLink>
      ),
    );


  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-xl text-base font-bold text-white shadow-sm"
          style={{ backgroundColor: brand.color }}
        >
          {brand.image}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-slate-900">
            {brand.name}
          </p>
          <p className="truncate text-[11px] text-slate-500">{brand.appName}</p>
        </div>
      </div>

      {user && (
        <div className="mx-3 mb-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--brand-primary,#0f766e)]/10 text-xs font-bold text-[var(--brand-primary,#0f766e)]">
              {initials(user.fullname)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.fullname}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {user.position || user.role}
              </p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {renderMenu(menu)}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
        >
          <LogOut size={18} strokeWidth={1.9} />
          Keluar
        </button>
      </div>
    </div>
  );


  return (
    <div className="min-h-dvh bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-4 grid size-8 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
              className="grid size-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {title}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {user?.branch}
                {user?.regional ? ` · ${user.regional}` : ""}
              </p>
            </div>
            <span
              className="hidden size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white sm:grid"
              style={{ backgroundColor: brand.color }}
              title={user?.fullname}
            >
              {initials(user?.fullname || "?")}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


