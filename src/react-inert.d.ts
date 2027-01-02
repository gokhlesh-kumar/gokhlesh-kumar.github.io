import "react";

// React 18 passes `inert` through to the page but has no type for it. React 19 does, so this can go then.
declare module "react" {
  interface HTMLAttributes<T> {
    inert?: "" | undefined;
  }
}
