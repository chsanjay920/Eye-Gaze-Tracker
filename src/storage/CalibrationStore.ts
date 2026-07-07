import { openDB } from 'idb'
import type { SavedCalibration } from '../types/index.ts'

const DB_NAME = 'eye-gaze-tracker'
const DB_VERSION = 1
const STORE_NAME = 'calibration'
const CALIBRATION_KEY = 'current'

export class CalibrationStore {
  private dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    },
  })

  async save(calibration: SavedCalibration): Promise<void> {
    const db = await this.dbPromise
    await db.put(STORE_NAME, calibration, CALIBRATION_KEY)
  }

  async load(): Promise<SavedCalibration | null> {
    const db = await this.dbPromise
    const data = await db.get(STORE_NAME, CALIBRATION_KEY)
    return data ?? null
  }

  async clear(): Promise<void> {
    const db = await this.dbPromise
    await db.delete(STORE_NAME, CALIBRATION_KEY)
  }
}
