import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useEffect, useRef, useState } from "react";
import { brand } from "../config/app";

export const cn = (
  ...values: Array<string | false | null | undefined>
): string => values.filter(Boolean).join(" ");

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[var(--brand-primary,#0f766e)] text-white shadow-lg shadow-[var(--brand-primary,#0f766e)]/20 hover:brightness-95",
  secondary:
    "bg-slate-900 text-white shadow-lg shadow-slate-900/15 hover:bg-slate-800",
  outline:
    "border border-slate-300 bg-white/80 text-slate-700 hover:border-slate-400 hover:bg-white",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3.5 text-xs",
  md: "h-11 gap-2 rounded-xl px-5 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-sm sm:text-base",
};

const baseClasses =
  "inline-flex items-center justify-center font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary,#0f766e)] disabled:cursor-not-allowed disabled:opacity-60";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  className,
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      {...props}
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      {...props}
    >
      {icon}
      {children}
    </a>
  );
}

const fieldClasses =
  "w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[var(--brand-primary,#0f766e)] focus:ring-4 focus:ring-[var(--brand-primary,#0f766e)]/10";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClasses, "h-11", className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldClasses, "h-11", className)} {...props}>
      {children}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(fieldClasses, "min-h-28 py-2.5", className)}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
      {error ? (
        <span className="block text-xs text-rose-600">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-slate-400">{hint}</span>
      ) : null}
    </label>
  );
}


export function BrandMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-xl font-bold text-white shadow-sm",
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: brand.color,
        fontSize: Math.max(11, Math.round(size * 0.36)),
      }}
    >
      {brand.image}
    </span>
  );
}

type Tone = "brand" | "slate" | "emerald" | "amber" | "sky" | "dark";

const toneClasses: Record<Tone, string> = {
  brand:
    "border-[var(--brand-primary,#0f766e)]/20 bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]",
  slate: "border-slate-200 bg-white text-slate-600",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  sky: "border-sky-200 bg-sky-50 text-sky-700",
  dark: "border-white/15 bg-white/10 text-teal-100",
};

export function Badge({
  children,
  tone = "brand",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold leading-none",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function IconTile({
  children,
  tone = "brand",
  className,
}: {
  children: ReactNode;
  tone?: "brand" | "dark" | "slate";
  className?: string;
}) {
  const styles =
    tone === "dark"
      ? "bg-white/10 text-teal-200"
      : tone === "slate"
        ? "bg-slate-100 text-slate-600"
        : "bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]";
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-xl",
        styles,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em]",
          align === "center" && "justify-center",
          tone === "dark" ? "text-teal-300" : "text-[var(--brand-primary,#0f766e)]",
        )}
      >
        <span
          className={cn(
            "h-px w-6",
            tone === "dark" ? "bg-teal-300" : "bg-[var(--brand-primary,#0f766e)]",
          )}
        />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-[2.15rem] lg:leading-[1.15]",
          tone === "dark" ? "text-white" : "text-slate-900",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-3 text-sm leading-7 sm:text-[15px]",
            tone === "dark" ? "text-slate-300" : "text-slate-500",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("reveal", visible && "is-visible", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

