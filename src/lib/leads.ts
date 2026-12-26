import "server-only";
import type { LeadStatus, Prisma } from "@prisma/client";
import { db } from "./db";

export const LEAD_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "QUOTED", "CLOSED"];

export function leadWhere(q?: string, status?: string): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {};
  if (status && LEAD_STATUSES.includes(status as LeadStatus)) where.status = status as LeadStatus;
  if (q?.trim()) {
    const contains = { contains: q.trim() }; // MySQL *_ci collation is already case-insensitive
    where.OR = [
      { name: contains }, { company: contains }, { phone: contains }, { email: contains }, { city: contains },
      { productType: contains }, { categoryName: contains }, { industry: { name: contains } },
    ];
  }
  return where;
}

export const findLeads = (q?: string, status?: string, take?: number) =>
  db.lead.findMany({ where: leadWhere(q, status), orderBy: { createdAt: "desc" }, include: { industry: true }, take });
