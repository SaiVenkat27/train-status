#!/usr/bin/env tsx
/**
 * Schedule Update Script
 *
 * Fetches GTFS data from South Central Railway and updates crossing-data.json
 * Run with: npm run update-schedule
 */

import { writeFileSync, readFileSync } from 'fs';
import { join } from 'path';

interface GTFSStopTime {
  trip_id: string;
  arrival_time: string;
  departure_time: string;
  stop_id: string;
  stop_sequence: number;
}

interface GTFSTrip {
  trip_id: string;
  route_id: string;
  service_id: string;
  trip_headsign: string;
  direction_id: number;
}

interface GTFSRoute {
  route_id: string;
  route_short_name: string;
  route_long_name: string;
  route_type: number;
}

interface GTFSCalendar {
  service_id: string;
  monday: number;
  tuesday: number;
  wednesday: number;
  thursday: number;
  friday: number;
  saturday: number;
  sunday: number;
  start_date: string;
  end_date: string;
}

// Mahabubnagar station stop ID (approximate - needs verification)
const MAHABUBNAGAR_STOP_ID = 'MBNR';

// Train type mapping based on route type
const ROUTE_TYPE_MAP: Record<number, string> = {
  0: 'suburban',   // Tram, Streetcar, Light rail
  1: 'express',    // Subway, Metro
  2: 'express',    // Rail
  3: 'express',    // Bus
  4: 'express',    // Ferry
  5: 'express',    // Cable tram
  6: 'express',    // Aerial lift
  7: 'express',    // Funicular
  11: 'express',   // Trolleybus
  12: 'express',   // Monorail
};

// Typical delay minutes by train type (seed data)
const TYPE_DELAYS: Record<string, number> = {
  express: 10,
  passenger: 15,
  freight: 25,
  suburban: 5,
  other: 10,
};

// Crossing configuration
const CROSSING_CONFIG = {
  id: 'MBNR-LC-01',
  name: 'Mahabubnagar Railway Crossing',
  lat: 16.74136,
  lon: 77.98225,
  typicalClosureMinutes: 4,
};

async function fetchGTFSData(): Promise<{
  stopTimes: GTFSStopTime[];
  trips: GTFSTrip[];
  routes: GTFSRoute[];
  calendar: GTFSCalendar[];
}> {
  // TODO: Replace with actual GTFS-RT feed URLs for South Central Railway
  // Current options:
  // 1. data.gov.in - check for GTFS datasets
  // 2. Indian Railways GTFS portal (if available)
  // 3. Third-party APIs (RailYatri, WhereIsMyTrain, etc.)

  console.log('Fetching GTFS data...');
  console.log('NOTE: GTFS feed URLs need to be configured for South Central Railway');

  // For now, return empty - we'll use the existing static data
  // This is where you'd integrate with real GTFS feeds
  return {
    stopTimes: [],
    trips: [],
    routes: [],
    calendar: [],
  };
}

function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function generateCrossingEvents(): any {
  // For now, use the manually curated data
  // In the future, this will be generated from GTFS data

  const existingData = JSON.parse(
    readFileSync(join(process.cwd(), 'public', 'crossing-data.json'), 'utf-8')
  );

  // Update lastUpdated timestamp
  existingData.lastUpdated = new Date().toISOString();
  existingData.source = 'Manual seed - South Central Railway timetable (updated via GitHub Actions)';

  return existingData;
}

async function main() {
  console.log('🚂 Starting schedule update...');

  try {
    // Fetch GTFS data (when feeds are available)
    await fetchGTFSData();

    // Generate crossing events from GTFS or use existing
    const crossingData = generateCrossingEvents();

    // Write updated data
    const outputPath = join(process.cwd(), 'public', 'crossing-data.json');
    writeFileSync(outputPath, JSON.stringify(crossingData, null, 2));

    console.log('✅ Schedule updated successfully');
    console.log(`📅 Last updated: ${crossingData.lastUpdated}`);
    console.log(`🚆 ${crossingData.trains.length} trains in schedule`);

  } catch (error) {
    console.error('❌ Failed to update schedule:', error);
    process.exit(1);
  }
}

main();