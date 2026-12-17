// Jest stand-in for @shopify/react-native-skia: drawing components render nothing,
// paths parse to empty objects. Enough to test the React side of illustrations.
import type { ReactNode } from 'react';

const Node = ({ children }: { children?: ReactNode }) => <>{children}</>;

module.exports = new Proxy(
  {
    __esModule: true,
    Skia: { Path: { MakeFromSVGString: (d: string) => ({ d }) } },
    vec: (x: number, y: number) => ({ x, y }),
  } as Record<string | symbol, unknown>,
  { get: (target, name) => (name in target ? target[name] : Node) },
);
