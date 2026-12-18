import { Injectable, computed, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Params, Router } from "@angular/router";
import { MessageService } from "primeng/api";
import { filter, map } from "rxjs";
import { Api } from "./api";
import {
  base,
  documentSchema,
  fresh,
  series,
  validate,
  type Article,
  type Series,
} from "./models";

const stashKey = "rotativa.borrador";

interface Question {
  header: string;
  message: string;
  accept: string;
  reject: string;
  danger: boolean;
  resolve: (ok: boolean) => void;
}

const titles: Record<string, string> = {
  biblioteca: "Biblioteca",
  series: "Series",
  calendario: "Calendario",
  editor: "Editor",
};

@Injectable({ providedIn: "root" })
export class Studio {
  private api = inject(Api);
  private router = inject(Router);
  private toast = inject(MessageService);

  articles = signal<Article[]>([]);
  styles = signal<Series[]>([base]);
  current = signal<Article | null>(null);
  question = signal<Question | null>(null);
  busy = signal(false);
  loaded = signal(false);
  busyKey = signal("");
  dirty = signal(false);
  ready: Promise<void>;

  private url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.parseUrl(this.router.url)),
    ),
    { initialValue: this.router.parseUrl(this.router.url) },
  );
  params = computed<Params>(() => this.url().queryParams);
  view = computed(
    () => this.url().root.children["primary"]?.segments[0]?.path ?? "",
  );
  title = computed(() => titles[this.view()] ?? "");
  selected = computed(() => Number(this.params()["serie"]) || 0);

  constructor() {
    this.ready = this.run(() => this.refresh(false)).finally(() =>
      this.loaded.set(true),
    );
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        if (!this.router.url.startsWith("/editor")) {
          this.current.set(null);
          sessionStorage.removeItem(stashKey);
        }
      });
  }

  style(id: number) {
    return this.styles().find((x) => x.id === id) ?? base;
  }

  notify(text: string) {
    this.toast.add({ severity: "success", summary: text, life: 4500 });
  }

  fail(text: string) {
    this.toast.add({ severity: "error", summary: text, sticky: true });
  }

  ask(
    header: string,
    message: string,
    accept: string,
    reject = "Cancelar",
    danger = false,
  ) {
    if (this.question()) {
      return Promise.resolve(false);
    }
    return new Promise<boolean>((resolve) => {
      this.question.set({ header, message, accept, reject, danger, resolve });
    });
  }

  answer(ok: boolean) {
    this.question()?.resolve(ok);
    this.question.set(null);
  }

  async run(fn: () => Promise<unknown>, key = "") {
    if (this.busy()) {
      return;
    }
    this.busy.set(true);
    this.busyKey.set(key);
    try {
      await fn();
    } catch (e) {
      if (e instanceof Error && e.name === "Error") {
        this.fail(e.message);
      } else {
        this.fail("No se pudo completar la operación.");
      }
    } finally {
      this.busy.set(false);
      this.busyKey.set("");
    }
  }

  async refresh(announce = true) {
    const state = await this.api.state();
    this.articles.set(state.articles);
    this.styles.set(state.series);
    if (state.errors.length) {
      this.fail("No se pudieron leer: " + state.errors.join(", "));
    } else if (announce) {
      this.notify(state.articles.length + " artículos leídos");
    }
  }

  async leave() {
    if (!this.dirty()) {
      return true;
    }
    const ok = await this.ask(
      "Cambios sin guardar",
      "Si sales ahora se perderán los cambios de este artículo.",
      "Salir sin guardar",
      "Seguir editando",
      true,
    );
    if (ok) {
      this.dirty.set(false);
    }
    return ok;
  }

  go(path: string, queryParams: Params = {}) {
    return this.router.navigate([path], { queryParams });
  }

  set(queryParams: Params, push = false) {
    return this.router.navigate([], {
      queryParams,
      queryParamsHandling: "merge",
      replaceUrl: !push,
    });
  }

  newId() {
    return Date.now();
  }

  next(id: number) {
    const numbers = this.articles()
      .filter((x) => x.seriesId === id)
      .map((x) => x.number);
    return Math.max(0, ...numbers) + 1;
  }

  open(id: string) {
    if (this.current()?.id === id) {
      return true;
    }
    const stashed = this.stashed(id);
    if (stashed) {
      this.current.set(stashed);
      this.dirty.set(true);
      return true;
    }
    const found = this.articles().find((x) => x.id === id);
    if (!found) {
      return false;
    }
    this.current.set(structuredClone(found));
    return true;
  }

  edit(a?: Article, duplicate = false) {
    const s = this.style(this.selected() || a?.seriesId || 1);
    const v = a ? structuredClone(a) : fresh(s, this.next(s.id));
    if (duplicate) {
      v.id = crypto.randomUUID();
      v.status = "Borrador";
      v.date = "";
      v.number = this.next(v.seriesId);
      v.title += " (copia)";
    }
    this.current.set(v);
    this.stash();
    return this.go("/editor/" + v.id);
  }

  touch() {
    this.dirty.set(true);
    this.stash();
  }

  private stash() {
    sessionStorage.setItem(stashKey, JSON.stringify(this.current()));
  }

  private stashed(id: string) {
    const raw = sessionStorage.getItem(stashKey);
    if (!raw) {
      return null;
    }
    const parsed: Article = JSON.parse(raw);
    return parsed.id === id ? parsed : null;
  }

  async save(a: Article) {
    const doc = validate(a, this.style(a.seriesId));
    const saved = await this.api.saveArticle(doc.article);
    this.articles.update((arr) => [...arr.filter((x) => x.id !== a.id), saved]);
    this.dirty.set(false);
    sessionStorage.removeItem(stashKey);
  }

  async saveStyle(s: Series) {
    if (!series.safeParse(s).success) {
      throw Error("Completa el nombre, el autor y la firma.");
    }
    const saved = await this.api.saveSeries(s);
    this.styles.update((arr) => [...arr.filter((x) => x.id !== s.id), saved]);
    this.set({ diseno: null });
    this.notify("Diseño guardado");
  }

  import(file: File) {
    return this.run(async () => {
      const raw = JSON.parse(await file.text());
      const doc = documentSchema.safeParse(raw);
      if (!doc.success) {
        const imported = series.parse(raw);
        this.styles.update((arr) => [
          ...arr.filter((x) => x.id !== imported.id),
          imported,
        ]);
        await this.set({ diseno: imported.id }, true);
        return;
      }
      const { article: a, series: s } = doc.data;
      if (!this.styles().some((x) => x.id === s.id)) {
        this.styles.update((arr) => [...arr, s]);
      }
      const exists = this.articles().some((x) => x.id === a.id);
      await this.edit(a, exists);
      this.touch();
    }, "importar");
  }
}
