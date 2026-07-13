import { getLedger, verifyChainIntegrity } from "../services/hederaService.js";

export async function listLedger(req, res) {
  res.json(await getLedger());
}

export async function verify(req, res) {
  res.json(await verifyChainIntegrity());
}
