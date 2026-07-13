export const INK = "#12141C";
export const PANEL = "#1B1E29";
export const HAIR = "#33384A";
export const BRASS = "#C9A227";
export const BRASS_SOFT = "#C9A22733";
export const TEAL = "#3ECFC0";
export const CRIMSON = "#E0503F";
export const PARCH = "#F1E8D6";
export const PARCH_2 = "#E7DAB8";
export const PARCH_INK = "#241E11";
export const TEXT = "#E9E5D8";
export const MUTED = "#8B8FA3";

export const CATS = ["Fiction", "Poetry", "Sci-Fi", "History", "Children"];
export const CAT_COLOR = { Fiction: BRASS, Poetry: TEAL, "Sci-Fi": "#7C8CF0", History: "#E0A03F", Children: "#6FCF97" };
export const CONDITIONS = ["New", "Like New", "Very Good", "Good", "Acceptable"];
export const BINDINGS = ["Hardcover", "Paperback", "Trade Paperback"];
export const SORTS = ["Best match", "Price: low to high", "Price: high to low", "Newest listed", "Highest rated seller"];
export const ORDER_STAGES = ["Placed", "Ledger confirmed", "Preparing", "Shipped", "Delivered"];

export function money(n) {
  return "$" + Number(n || 0).toFixed(2);
}
