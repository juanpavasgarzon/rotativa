import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
} from "@angular/core";
import { DialogModule } from "primeng/dialog";
import { ActionButton } from "../action-button/action-button";

@Component({
  selector: "app-dialog",
  imports: [DialogModule, ActionButton],
  templateUrl: "./dialog.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dialog {
  readonly heading = input.required<string>();
  readonly width = input("32rem");
  readonly dismissable = input(true);
  readonly closable = input(true);
  readonly closed = output<void>();

  @HostListener("document:keydown.escape")
  escape() {
    this.closed.emit();
  }
}
