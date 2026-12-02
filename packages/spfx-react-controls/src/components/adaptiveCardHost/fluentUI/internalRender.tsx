import { createRootCompat } from "./renderCompat";

export const internalRender = (renderReact: () => JSX.Element): HTMLElement => {
  const div = document.createElement("div");
  const root = createRootCompat(div);
  root.render(renderReact());
  return div;
};
