import { NextResponse } from 'next/server';
import os from 'os';

// GET — Return the server's LAN IP so QR codes work on mobile
export async function GET() {
  try {
    const interfaces = os.networkInterfaces();
    let lanIp = '';

    // Find the first non-internal IPv4 address
    // Node.js 18+ returns family as number (4/6) instead of string ('IPv4'/'IPv6')
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        const isIPv4 =
          iface.family === 'IPv4' ||
          (iface as any).family === 4;

        if (isIPv4 && !iface.internal) {
          lanIp = iface.address;
          break;
        }
      }
      if (lanIp) break;
    }

    return NextResponse.json({
      success: true,
      lanIp: lanIp || null,
      port: process.env.PORT || '3000',
    });
  } catch (error) {
    console.error('Network info error:', error);
    return NextResponse.json({ success: false, lanIp: null });
  }
}
