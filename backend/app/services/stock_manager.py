"""Persistent SQLite stock lot inventory manager for stored TOP crops."""
from datetime import datetime, timezone
from app.db import get_conn


def list_stock_lots() -> dict:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM stock_lots ORDER BY CASE WHEN remaining_qtl > 0 THEN 0 ELSE 1 END, id ASC"
        ).fetchall()
    lots = [dict(r) for r in rows]
    total_remaining = round(sum(l["remaining_qtl"] for l in lots), 1)
    total_sold = round(sum(l["sold_qtl"] for l in lots), 1)
    total_sorted_rot = round(sum(l["sorted_rot_qtl"] for l in lots), 1)
    return {
        "lots": lots,
        "summary": {
            "active_lots_count": sum(1 for l in lots if l["remaining_qtl"] > 0),
            "total_remaining_qtl": total_remaining,
            "total_sold_qtl": total_sold,
            "total_sorted_rot_qtl": total_sorted_rot,
        },
    }


def create_stock_lot(
    crop: str,
    total_qtl: float,
    storage_type: str = "Kanda Chawl",
    probe_linked: bool = True,
    stored_days_ago: int = 0,
) -> dict:
    qty = max(0.5, float(total_qtl))
    now = datetime.now(timezone.utc).isoformat()
    prefix = "BIN-MH" if probe_linked else f"LOT-{crop[:3].upper()}"
    with get_conn() as conn:
        max_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM stock_lots").fetchone()[0]
        bin_code = f"{prefix}-{44 + max_id:03d}" if probe_linked else f"{prefix}-{max_id + 1:02d}"
        cur = conn.execute(
            """
            INSERT INTO stock_lots
            (bin_code, crop, storage_type, total_qtl, remaining_qtl, sold_qtl, sorted_rot_qtl, stored_days_ago, probe_linked, scenario, probe_mode, updated_at)
            VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?, 'fresh_jar', 'BLE', ?)
            """,
            (bin_code, crop, storage_type, qty, qty, int(stored_days_ago), int(probe_linked), now),
        )
        conn.commit()
        lot_id = cur.lastrowid
    res = list_stock_lots()
    res["created_lot_id"] = lot_id
    return res


def update_stock_lot(lot_id: int, action: str, qty_qtl: float) -> dict:
    """Apply 'sell' or 'sort_rot' movement cleanly without allowing negative stock."""
    if action not in ("sell", "sort_rot"):
        raise ValueError("Action must be 'sell' or 'sort_rot'.")
    qty = max(0.1, float(qty_qtl))
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM stock_lots WHERE id = ?", (lot_id,)).fetchone()
        if not row:
            raise LookupError("Stock lot not found.")
        rem = float(row["remaining_qtl"])
        applied = round(min(rem, qty), 1)
        new_rem = round(max(0.0, rem - applied), 1)
        if action == "sell":
            conn.execute(
                "UPDATE stock_lots SET remaining_qtl = ?, sold_qtl = sold_qtl + ?, updated_at = ? WHERE id = ?",
                (new_rem, applied, now, lot_id),
            )
        else:
            conn.execute(
                "UPDATE stock_lots SET remaining_qtl = ?, sorted_rot_qtl = sorted_rot_qtl + ?, updated_at = ? WHERE id = ?",
                (new_rem, applied, now, lot_id),
            )
        conn.commit()
    res = list_stock_lots()
    res["applied_qtl"] = applied
    return res
