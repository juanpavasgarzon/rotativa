import { Component, Input, computed, inject, output } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { InputTextModule } from "primeng/inputtext";
import { Api } from "../core/api";
import { ActionButton } from "../common/ui/action-button/action-button";
import { Field } from "../common/ui/field/field";
import type { Article } from "../core/models";
import { Studio } from "../core/studio";

@Component({
  selector: "draft-assistant",
  imports: [FormsModule, InputTextModule, ActionButton, Field],
  template: `
    <div class="stack">
      <p class="note">
        Claude escribe el artículo completo: título, nueve láminas y el texto de
        LinkedIn. Después lo revisas lámina por lámina.
      </p>
      <app-field label="¿Sobre qué quieres escribir?" required>
        <input
          pInputText
          placeholder="Ej. Cómo manejar un fallo de red"
          [(ngModel)]="topic"
        />
      </app-field>
      <div>
        <app-action-button
          variant="primary"
          [label]="generating() ? 'Generando…' : 'Generar artículo'"
          icon="microchip-ai"
          [loading]="generating()"
          [disabled]="!topic.trim()"
          (click)="generate()"
        />
      </div>
    </div>
  `,
})
export class Assistant {
  @Input({ required: true }) a!: Article;
  st = inject(Studio);
  api = inject(Api);
  changed = output<void>();
  topic = "";
  readonly generating = computed(() => this.st.busyKey() === "generar");

  generate() {
    this.st.run(async () => {
      const made = await this.api.draft(this.topic.trim());
      if (this.a.title.trim() || this.a.post.trim()) {
        const ok = await this.st.ask(
          "Reemplazar el contenido",
          "El artículo generado sustituye el título, el texto y las láminas del editor.",
          "Usar artículo",
        );
        if (!ok) {
          return;
        }
      }
      Object.assign(this.a, made, {
        slides: made.slides.map((x) => ({ ...x, image: "" })),
        status: "Borrador",
        date: "",
      });
      this.changed.emit();
      this.st.notify("Artículo generado, revísalo");
    }, "generar");
  }
}
