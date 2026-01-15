import { getPresentationSlides } from "@/modules/presentation/services/get-presentation-slides";
import { PresentationDeck } from "@/modules/presentation/components/presentation-deck";

export default async function PresentationPage() {
  const { slides, title, references } = await getPresentationSlides();

  return <PresentationDeck slides={slides} title={title} references={references} />;
}
