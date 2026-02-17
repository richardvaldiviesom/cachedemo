import { NextResponse } from 'next/server';

export async function GET() {
  // Generate a random value and timestamp
  const value = Math.floor(Math.random() * 1000);
  const timestamp = new Date().toISOString();
  
  return NextResponse.json({
    value,
    timestamp,
    message: 'Fresh data from API'
  });
}
