/* eslint-disable @typescript-eslint/no-floating-promises */

import * as React from "react";
import { ILivePersonaProps } from ".";

/** Renders the supplied persona template. */
export const LivePersona: React.FunctionComponent<ILivePersonaProps> = (
  props: React.PropsWithChildren<ILivePersonaProps>
) => {
  const { template } = props;

  return <>{template}</>;
};
