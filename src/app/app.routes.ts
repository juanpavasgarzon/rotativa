import { inject } from "@angular/core";
import {
  CanActivateFn,
  CanDeactivateFn,
  Router,
  Routes,
} from "@angular/router";
import { Calendar } from "./calendar/calendar";
import { Studio } from "./core/studio";
import { Editor } from "./editor/editor";
import { Library } from "./library/library";
import { SeriesList } from "./series/series";

const openDraft: CanActivateFn = async (route) => {
  const st = inject(Studio);
  const router = inject(Router);
  await st.ready;
  return (
    st.open(route.paramMap.get("id")!) || router.createUrlTree(["/biblioteca"])
  );
};

const leaveDraft: CanDeactivateFn<Editor> = () => inject(Studio).leave();

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "biblioteca" },
  { path: "biblioteca", component: Library },
  { path: "series", component: SeriesList },
  { path: "calendario", component: Calendar },
  {
    path: "editor/:id",
    component: Editor,
    canActivate: [openDraft],
    canDeactivate: [leaveDraft],
  },
  { path: "**", redirectTo: "biblioteca" },
];
