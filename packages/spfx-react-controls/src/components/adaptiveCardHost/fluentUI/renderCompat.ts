import * as ReactDOM from "react-dom";

interface RootCompat {
  render(element: React.ReactNode): void;
  unmount(): void;
}

// React 18 exports createRoot on the main react-dom package.
// React 17 does not, so we fall back to the legacy ReactDOM.render API.
type ReactDOM18 = typeof ReactDOM & {
  createRoot: (container: Element) => RootCompat;
};

export function createRootCompat(container: Element): RootCompat {
  if ("createRoot" in ReactDOM) {
    return (ReactDOM as ReactDOM18).createRoot(container);
  }
  return {
    render: (element: React.ReactNode) =>
      ReactDOM.render(element as React.ReactElement, container),
    unmount: () => ReactDOM.unmountComponentAtNode(container),
  };
}
