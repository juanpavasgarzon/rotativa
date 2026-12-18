import { Injectable } from "@angular/core";
import type { Article, Series } from "./models";

export interface State {
  articles: Article[];
  series: Series[];
  errors: string[];
}

export interface Draft {
  title: string;
  topic: string;
  post: string;
  slides: Omit<Article["slides"][number], "image">[];
}

@Injectable({ providedIn: "root" })
export class Api {
  state() {
    return this.call<State>("/api/state");
  }

  saveArticle(value: Article) {
    return this.send<Article>("/api/articles", "PUT", value);
  }

  saveSeries(value: Series) {
    return this.send<Series>("/api/series", "PUT", value);
  }

  draft(topic: string) {
    return this.send<Draft>("/api/draft", "POST", { topic });
  }

  exportPdf(id: string, pdf: Blob) {
    return this.call<{ folder: string }>("/api/articles/" + id + "/pdf", {
      method: "POST",
      body: pdf,
    });
  }

  private send<T>(url: string, method: string, body: unknown) {
    return this.call<T>(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  private async call<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url, init);
    } catch {
      throw Error("No hay conexión con el servidor. Ejecuta npm run api.");
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw Error(data?.error ?? "No se pudo completar la operación.");
    }
    return data as T;
  }
}
