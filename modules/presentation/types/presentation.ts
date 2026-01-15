export interface Slide {
  id: string;
  title: string;
  markdown: string;
  slideNumber: number;
  totalSlides: number;
}

export interface PresentationData {
  slides: Slide[];
  title: string;
  references: Record<string, string>;
}
