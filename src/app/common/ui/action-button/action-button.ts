import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { ButtonDirective } from "primeng/button";
import { Tooltip } from "primeng/tooltip";
import { Icon, type IconName } from "../icon/icon";

type ButtonVariant = "outline" | "primary" | "danger";

@Component({
  selector: "app-action-button",
  imports: [ButtonDirective, NgTemplateOutlet, Tooltip, Icon],
  templateUrl: "./action-button.html",
  styleUrl: "./action-button.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionButton {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly variant = input<ButtonVariant>("outline");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly href = input<string | null>(null);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly newTab = input(false, { transform: booleanAttribute });

  protected readonly outlined = computed(() => {
    return this.variant() === "outline" || this.variant() === "danger";
  });
  protected readonly severity = computed(() => {
    return this.variant() === "danger" ? "danger" : "secondary";
  });
}
