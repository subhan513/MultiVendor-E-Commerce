/**
 * Shared presentation pieces for the seller dashboard and the admin area.
 *
 * Everything here is pure presentation on top of `components/ui` — no redux,
 * no endpoints — so the seller tables, the admin tables and both overviews
 * look and behave the same (toolbar, status badges, currency, empty states,
 * horizontal scrolling on small screens).
 */
import React from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Link } from "react-router-dom";
import { Badge, Button, Card, Modal, Skeleton, cx } from "../ui";
import { statusTone } from "./dashboardFormat";

/* ------------------------------------------------------------ status badge */

/**
 * Order / withdrawal status pill. Tone is derived from the status text, so new
 * backend statuses still render sensibly instead of disappearing.
 */
export const StatusBadge = ({ status }) => (
  <Badge tone={statusTone(status)}>{status || "Unknown"}</Badge>
);

/* ----------------------------------------------------------------- avatars */

/**
 * Round avatar that degrades to initials when the image is missing or broken —
 * `avatar.url` is frequently absent on seed data and used to render a broken
 * image icon (or crash when read as `avatar.url` without a guard).
 */
export const Avatar = ({ src, name, size = 40, className = "" }) => {
  const [failed, setFailed] = React.useState(false);
  const initials = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const dimension = { width: size, height: size };

  if (!src || failed) {
    return (
      <span
        style={dimension}
        className={cx(
          "inline-flex items-center justify-center rounded-full bg-brand-100",
          "text-brand-700 font-semibold select-none shrink-0",
          className,
        )}
        aria-hidden="true"
      >
        {initials || "?"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name ? `${name} avatar` : ""}
      style={dimension}
      onError={() => setFailed(true)}
      className={cx("rounded-full object-cover shrink-0", className)}
    />
  );
};

/** Square product thumbnail with the same missing-image handling. */
export const Thumb = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={cx(
          "flex items-center justify-center rounded-xl bg-ink-100 text-ink-400",
          className,
        )}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 16.5 8 11l4 4 3-3 5 5M4 4h16v16H4z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ""}
      onError={() => setFailed(true)}
      className={cx("object-cover rounded-xl bg-ink-100", className)}
    />
  );
};

/* -------------------------------------------------------------- stat cards */

const STAT_TONES = {
  brand: "bg-brand-50 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
};

export const StatCard = ({
  icon,
  label,
  value,
  hint,
  to,
  linkLabel,
  tone = "brand",
  loading = false,
}) => (
  <Card hover className="p-5 flex flex-col gap-3">
    <div className="flex items-start gap-3">
      <span
        className={cx(
          "w-11 h-11 rounded-xl flex items-center justify-center shrink-0",
          STAT_TONES[tone] || STAT_TONES.brand,
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-ink-500">{label}</p>
        {loading ? (
          <Skeleton className="h-7 w-24 mt-1.5" />
        ) : (
          <p className="text-2xl font-semibold text-ink-900 tracking-tight mt-0.5 truncate">
            {value}
          </p>
        )}
        {hint && <p className="text-xs text-ink-400 mt-1">{hint}</p>}
      </div>
    </div>
    {to && (
      <Link
        to={to}
        className="text-[13px] font-semibold text-brand-600 hover:text-brand-700 transition mt-auto"
      >
        {linkLabel || "View"} &rarr;
      </Link>
    )}
  </Card>
);

/* ------------------------------------------------------------ table shell */

export const TableSkeleton = ({ rows = 6 }) => (
  <div className="p-5 space-y-3" aria-hidden="true">
    <Skeleton className="h-10 w-full" />
    {Array.from({ length: rows }).map((_, index) => (
      <Skeleton key={index} className="h-12 w-full" />
    ))}
  </div>
);

const GRID_SX = {
  border: 0,
  "& .MuiDataGrid-columnHeaders": { borderRadius: 0 },
  "& .MuiDataGrid-cell": { outline: "none !important" },
};

/**
 * One consistent table: heading + toolbar, loading skeleton, empty state, and
 * a horizontally scrollable viewport so wide grids never blow out the layout
 * on phones.
 */
export const DataTable = ({
  title,
  subtitle,
  toolbar,
  rows = [],
  columns,
  loading = false,
  emptyState,
  ariaLabel,
  pageSize = 10,
  height = 540,
  minWidth = 720,
  className = "",
}) => (
  <Card className={cx("overflow-hidden", className)}>
    {(title || toolbar) && (
      <div className="flex items-start justify-between gap-4 flex-wrap px-5 py-4 border-b border-ink-200/70">
        <div>
          {title && (
            <h2 className="text-base font-semibold text-ink-900">{title}</h2>
          )}
          {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
        </div>
        {toolbar && (
          <div className="flex items-center gap-2 flex-wrap">{toolbar}</div>
        )}
      </div>
    )}

    {loading ? (
      <TableSkeleton />
    ) : rows.length === 0 && emptyState ? (
      emptyState
    ) : (
      <div className="w-full overflow-x-auto scrollbar-none">
        <div style={{ height, minWidth }}>
          <DataGrid
            rows={rows}
            columns={columns}
            aria-label={ariaLabel || title || "Data table"}
            initialState={{
              pagination: { paginationModel: { pageSize, page: 0 } },
            }}
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            disableColumnMenu
            rowHeight={58}
            columnHeaderHeight={48}
            sx={GRID_SX}
          />
        </div>
      </div>
    )}
  </Card>
);

/* --------------------------------------------------------- confirm dialog */

/**
 * Confirmation step for destructive actions. Uses the shared `Modal` rather
 * than `window.confirm`, which blocks the whole page (and is unstyled).
 */
export const ConfirmDialog = ({
  open,
  title = "Are you sure?",
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onClose,
}) => (
  <Modal open={open} onClose={loading ? () => {} : onClose} title={title}>
    {description && <p className="text-sm text-ink-600">{description}</p>}
    <div className="mt-6 flex items-center justify-end gap-3">
      <Button variant="secondary" onClick={onClose} disabled={loading}>
        {cancelLabel}
      </Button>
      <Button variant="danger" onClick={onConfirm} loading={loading}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

/* ---------------------------------------------------------- icon utilities */

/** Small square icon button for table row actions. */
const ICON_ACTION_TONES = {
  neutral: "text-ink-500 hover:bg-ink-100 hover:text-ink-800",
  danger: "text-accent-600 hover:bg-accent-600/10",
  success: "text-emerald-600 hover:bg-emerald-600/10",
};

export const IconAction = ({
  label,
  onClick,
  to,
  tone = "neutral",
  disabled = false,
  children,
}) => {
  const classes = cx(
    "w-9 h-9 rounded-lg inline-flex items-center justify-center transition",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40",
    ICON_ACTION_TONES[tone] || ICON_ACTION_TONES.neutral,
    disabled && "opacity-40 cursor-not-allowed pointer-events-none",
  );

  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={classes}
    >
      {children}
    </button>
  );
};

export default DataTable;
