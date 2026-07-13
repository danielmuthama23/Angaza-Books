import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing bearer token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden — insufficient role" });
    }
    next();
  };
}

/** Verifies the shared-secret header the Python CV microservice sends on webhook calls. */
export function requireServiceSecret(req, res, next) {
  const secret = req.headers["x-service-secret"];
  if (!secret || secret !== process.env.CV_SERVICE_SHARED_SECRET) {
    return res.status(401).json({ error: "Invalid service secret" });
  }
  next();
}
