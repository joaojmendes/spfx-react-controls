import React from 'react';
import { Stack } from '@spteck/spfx-react-controls';

import { DetailsListConfigurationShowcase } from '../samples/detailsList/DetailsListConfigurationShowcase';
import { DetailsListCoreShowcase } from '../samples/detailsList/DetailsListCoreShowcase';
import { DetailsListInteractionShowcase } from '../samples/detailsList/DetailsListInteractionShowcase';
import { DetailsListMenuShowcase } from '../samples/detailsList/DetailsListMenuShowcase';
import { DetailsListStatesShowcase } from '../samples/detailsList/DetailsListStatesShowcase';
import { PageHeader } from '../components/PageHeader';

export const DetailsListShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="DetailsList"
      description="Fluent UI v9 data lists with virtualization, selection, grouping, loading states, menus, drag and drop, custom rendering, and imperative commands."
    />
    <DetailsListCoreShowcase />
    <DetailsListConfigurationShowcase />
    <DetailsListStatesShowcase />
    <DetailsListMenuShowcase />
    <DetailsListInteractionShowcase />
  </Stack>
);
