import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from "@angular/core";

@Component({
  selector: "app-field",
  templateUrl: "./field.html",
  styleUrl: "./field.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Field {
  readonly label = input.required<string>();
  readonly hint = input("");
  readonly required = input(false, { transform: booleanAttribute });
}
