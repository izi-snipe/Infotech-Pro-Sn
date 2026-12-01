export class ApiHtmlFallbackError extends Error {
  constructor(message?: string) {
    super(
      message ||
        "Le serveur backend API (/api/*) n'est pas actif sur cet hébergement statique. Utilisez l'URL Cloud Run de l'application ou définissez VITE_API_BASE_URL."
    );
    this.name = 'ApiHtmlFallbackError';
  }
}

export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '');
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function safeParseJsonResponse<T = Record<string, any>>(res: Response): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const raw = await res.text();
  const trimmed = raw.trim();

  if (
    !trimmed ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<') ||
    (contentType.includes('text/html') && !contentType.includes('application/json'))
  ) {
    throw new ApiHtmlFallbackError();
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    if (!res.ok) {
      throw new Error(`Erreur serveur (${res.status}) : réponse invalide.`);
    }
    throw new Error('Réponse JSON invalide reçue du serveur.');
  }
}
