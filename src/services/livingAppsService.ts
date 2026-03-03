// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Strecken, Ziele, Laufeinheiten } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

export class LivingAppsService {
  // --- STRECKEN ---
  static async getStrecken(): Promise<Strecken[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.STRECKEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getStreckenEntry(id: string): Promise<Strecken | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.STRECKEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createStreckenEntry(fields: Strecken['fields']) {
    return callApi('POST', `/apps/${APP_IDS.STRECKEN}/records`, { fields });
  }
  static async updateStreckenEntry(id: string, fields: Partial<Strecken['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.STRECKEN}/records/${id}`, { fields });
  }
  static async deleteStreckenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.STRECKEN}/records/${id}`);
  }

  // --- ZIELE ---
  static async getZiele(): Promise<Ziele[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZIELE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getZieleEntry(id: string): Promise<Ziele | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZIELE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createZieleEntry(fields: Ziele['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ZIELE}/records`, { fields });
  }
  static async updateZieleEntry(id: string, fields: Partial<Ziele['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ZIELE}/records/${id}`, { fields });
  }
  static async deleteZieleEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ZIELE}/records/${id}`);
  }

  // --- LAUFEINHEITEN ---
  static async getLaufeinheiten(): Promise<Laufeinheiten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.LAUFEINHEITEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getLaufeinheitenEntry(id: string): Promise<Laufeinheiten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.LAUFEINHEITEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createLaufeinheitenEntry(fields: Laufeinheiten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.LAUFEINHEITEN}/records`, { fields });
  }
  static async updateLaufeinheitenEntry(id: string, fields: Partial<Laufeinheiten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.LAUFEINHEITEN}/records/${id}`, { fields });
  }
  static async deleteLaufeinheitenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.LAUFEINHEITEN}/records/${id}`);
  }

}