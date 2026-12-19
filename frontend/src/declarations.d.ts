// src/declarations.d.ts
declare module 'culori'

declare module 'zdog' {
  type ZdogCtor = new (options?: Record<string, unknown>) => unknown
  interface ZdogStatic {
    Illustration: ZdogCtor
    Box: ZdogCtor
    Cone: ZdogCtor
    Cylinder: ZdogCtor
    Hemisphere: ZdogCtor
    Group: ZdogCtor
    Shape: ZdogCtor
    Rect: ZdogCtor
    RoundedRect: ZdogCtor
    Ellipse: ZdogCtor
    Polygon: ZdogCtor
    TAU: number
    easeInOut: (t: number, power?: number) => number
  }
  const Zdog: ZdogStatic
  export default Zdog
}
