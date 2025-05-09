declare module './lib/protected-route' {
  export function ProtectedRoute(props: { path: string; component: () => JSX.Element }): JSX.Element;
}