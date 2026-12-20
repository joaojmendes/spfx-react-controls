import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { CallToActionGroupViewSample } from '../samples/callToActionGroup/CallToActionGroupViewSample';
import { CallToActionGroupEditableSample } from '../samples/callToActionGroup/CallToActionGroupEditableSample';
import { CallToActionGroupNarrowSample } from '../samples/callToActionGroup/CallToActionGroupNarrowSample';

export const CallToActionGroupShowcase: React.FC = () => (
  <React.Fragment>
    <PageHeader
      title="CallToActionGroup"
      description="An ordered, serializable group of call-to-action buttons and links — theme colors only, safe URL validation, icons via the IconPicker vocabulary, container-aware full-width behavior, and host-owned action resolution."
    />

    <ShowcaseSection
      title="View mode"
      description="Buttons forward their opaque actionId to the host resolver; links navigate semantically. Serialized items never embed HTML, scripts, or callbacks."
      previewStyle={{ width: '100%' }}
    >
      <CallToActionGroupViewSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Editable mode"
      description="Accessible add/edit/remove chrome with an inline editor form (label, type, size, appearance, URL with protocol allowlist, new window, icon). Item activation never fires host actions while editing."
      previewStyle={{ width: '100%' }}
    >
      <CallToActionGroupEditableSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Container-aware layout"
      description="Measured with a ResizeObserver on the rendered container (never the viewport). Shrink the container below 480px and items stack and stretch to full width with no horizontal overflow — the same behavior a small widget gets inside a wide desktop page."
      previewStyle={{ width: '100%' }}
    >
      <CallToActionGroupNarrowSample />
    </ShowcaseSection>
  </React.Fragment>
);