import * as AC from "adaptivecards";

import React, { useEffect, useRef } from "react";

import { Template } from "adaptivecards-templating";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";

export interface RenderAdaptiveCardProps {
  // JSON definition of the Adaptive Card template
  card: any;
  // Data object to bind to the template
  data: any;
}

export const RenderAdaptiveCard: React.FC<RenderAdaptiveCardProps> = ({ card, data }) => {
  const cardContainer = useRef<HTMLDivElement>(null);
  const commonStrings = useCommonStrings();

  useEffect(() => {
    if (!cardContainer.current) return;

    // Clear previous content if any
    cardContainer.current.innerHTML = "";

    // Create a template instance and expand it with the data.
    const template = new Template(card);
    const cardPayload = template.expand({ $root: data });

    // Create an AdaptiveCard instance and parse the expanded JSON.
    const adaptiveCard = new AC.AdaptiveCard();
    adaptiveCard?.parse(cardPayload);

    // Render the adaptive card and attach it to the container.
    const renderedCard = adaptiveCard.render();
    if (renderedCard) {
      cardContainer.current.appendChild(renderedCard);
    }
  }, [card, data]);

  return <div ref={cardContainer} role="region" aria-label={commonStrings.adaptiveCard} />;
};

export default RenderAdaptiveCard;
