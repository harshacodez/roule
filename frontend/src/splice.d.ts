// src/splide.d.ts

declare module '@splidejs/react-splide' {
    // We explicitly declare the components we need as 'any' or generic React components
    // to bypass the strict export check.
    export const Splide: React.ComponentType<any>;
    export const SplideSlide: React.ComponentType<any>;
    export const SplideTrack: React.ComponentType<any>;
}

declare module '@splidejs/react-splide/css' {
    const content: any;
    export default content;
}