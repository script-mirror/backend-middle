import { Injectable, Logger } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';

// Define a type for GeoJSON data
export interface GeoJsonData {
  name: string;
  geoJson: any;
  description?: string;
}

@Injectable()
export class GeoJsonService {
  // Store available GeoJSON files in memory
  private readonly logger = new Logger(GeoJsonService.name);
  private geoJsonFiles: Record<string, GeoJsonData> = {};
  // Use a path that works in both development and production (Docker) environments
  private dataDir: string;

  constructor() {
    // Determine the appropriate data directory path
    this.initializeDataDirectory();

    // Load available GeoJSON files during service initialization
    this.logger.log('GeoJson Service initialized');
    this.ensureDataDirectoryExists();
    this.loadGeoJsonFiles();
  }

  // Initialize data directory with appropriate path for the current environment
  private initializeDataDirectory() {
    // For production (Docker), use a path where node user has permissions
    if (process.env.NODE_ENV === 'production') {
      // Use /app/data/geojson which is created in the Dockerfile with proper permissions
      this.dataDir = '/app/data/geojson';
      this.logger.log(`Using production data directory: ${this.dataDir}`);
    } else {
      // For development, use a path that works with the source code structure
      this.dataDir = path.join(__dirname, '..', '..', 'data', 'geojson');
      this.logger.log(`Using development data directory: ${this.dataDir}`);
    }
  }

  // Ensure the data directory exists
  private ensureDataDirectoryExists() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        this.logger.log(`Creating GeoJSON data directory at ${this.dataDir}`);
        fs.mkdirSync(this.dataDir, { recursive: true });
      } else {
        this.logger.log(`GeoJSON data directory exists at ${this.dataDir}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to create data directory: ${error.message}`,
        error.stack,
      );
    }
  }

  // Load all GeoJSON files from the data directory
  private loadGeoJsonFiles() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        this.logger.warn('GeoJSON data directory does not exist');
        return;
      }

      const files = fs.readdirSync(this.dataDir);
      if (files.length === 0) {
        this.logger.warn('No files found in GeoJSON data directory');
        return;
      }

      this.logger.log(
        `Found ${files.length} files in data directory: ${files.join(', ')}`,
      );

      let loadedCount = 0;

      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.dataDir, file);
          const name = file.replace('.json', '');

          try {
            const fileStats = fs.statSync(filePath);
            const fileSizeMB = (fileStats.size / (1024 * 1024)).toFixed(2);

            this.logger.debug(
              `Processing GeoJSON file: ${file} (${fileSizeMB} MB)`,
            );
            const geoJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));

            this.geoJsonFiles[name] = {
              name,
              geoJson,
              description: `GeoJSON data for ${name}`,
            };

            loadedCount++;
            this.logger.log(`Loaded GeoJSON file: ${name} (${fileSizeMB} MB)`);
          } catch (fileError) {
            this.logger.warn(
              `Failed to parse GeoJSON file ${file}: ${fileError.message}`,
            );
          }
        }
      }

      if (loadedCount > 0) {
        this.logger.log(
          `Successfully loaded ${loadedCount} GeoJSON files into memory`,
        );
      } else {
        this.logger.warn('No GeoJSON files were loaded');
      }
    } catch (error) {
      this.logger.error('Error loading GeoJSON files:', error.stack);
    }
  }

  // Get all available GeoJSON data
  async findAll(): Promise<GeoJsonData[]> {
    return Object.values(this.geoJsonFiles);
  }

  // Get GeoJSON data by name
  async findByName(name: string): Promise<GeoJsonData | null> {
    return this.geoJsonFiles[name] || null;
  }
}
