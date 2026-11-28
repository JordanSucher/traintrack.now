import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

// Reuse one client across invocations on a warm function instance
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
globalForPrisma.prisma = prisma;

export async function GET() {
  // Get the latest beacon report for every unique beaconId
  const beacons = await prisma.beaconTripMapping.findMany({
    distinct: ['beaconId'],
    orderBy: [
      { beaconId: 'asc' },            // Group by beaconId
      { latestBeaconReport: 'desc' }  // For each group, take the most recent report
    ],
  });

  // The cron only writes new mappings every 13 minutes, so let Vercel's CDN
  // serve this for 5 minutes. Without this, every open tab polling every 30s
  // hits Postgres and keeps the Neon compute from ever scaling to zero.
  return NextResponse.json(beacons, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
