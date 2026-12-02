import React from 'react';
import { Button, Spinner, tokens } from '@fluentui/react-components';
import {
  DetailsList,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import { sampleData, type SampleRow } from '../../data/dataShowcaseData';
import detailsListStatesSource from './DetailsListStatesShowcase.tsx.raw';
import { detailsListFrameStyle, sampleDetailsColumns } from './detailsListShowcaseShared';

type DataState = 'loading' | 'shimmer' | 'custom' | 'empty' | 'loaded';

const stateOptions: readonly { label: string; value: DataState }[] = [
  { label: 'Initial loading', value: 'loading' },
  { label: 'Shimmer', value: 'shimmer' },
  { label: 'Custom placeholder', value: 'custom' },
  { label: 'Empty', value: 'empty' },
  { label: 'Loaded', value: 'loaded' },
];

export const DetailsListStatesShowcase: React.FC = () => {
  const [dataState, setDataState] = React.useState<DataState>('shimmer');
  const showShimmer = dataState === 'shimmer' || dataState === 'custom';

  return (
    <ShowcaseSection
      title="DetailsList Data States"
      description="Production states for initial loading, standard shimmer, custom placeholders, empty results, and loaded records."
      code={detailsListStatesSource}
    >
      <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-states">
        <Stack direction="horizontal" gap="s" wrap>
          {stateOptions.map((option) => (
            <Button
              key={option.value}
              size="small"
              appearance={dataState === option.value ? 'primary' : 'outline'}
              onClick={() => setDataState(option.value)}
            >
              <TypographyControl>{option.label}</TypographyControl>
            </Button>
          ))}
        </Stack>
        <Stack width="100%" style={detailsListFrameStyle}>
          <DetailsList<SampleRow>
            items={dataState === 'loaded' ? sampleData.slice(0, 7) : []}
            columns={sampleDetailsColumns}
            getKey={(item) => item.id}
            height={300}
            isLoading={dataState === 'loading'}
            loadingMessage={<TypographyControl>Fetching the employee directory</TypographyControl>}
            enableShimmer={showShimmer}
            shimmerLines={6}
            onRenderCustomPlaceholder={
              dataState === 'custom'
                ? (_, rowIndex) => (
                    <Stack
                      role="presentation"
                      direction="horizontal"
                      alignItems="center"
                      gap="m"
                      paddingLeft="m"
                      paddingRight="m"
                      style={{
                        height: 42,
                        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
                      }}
                    >
                      <Spinner size="extra-tiny" />
                      <TypographyControl color={tokens.colorNeutralForeground3}>
                        Preparing employee record {(rowIndex ?? 0) + 1}
                      </TypographyControl>
                    </Stack>
                  )
                : undefined
            }
            emptyState={
              <Stack direction="vertical" alignItems="center" gap="xs">
                <TypographyControl fontWeight="semibold">No employees found</TypographyControl>
                <TypographyControl color={tokens.colorNeutralForeground3}>
                  Change the filters or refresh the directory.
                </TypographyControl>
              </Stack>
            }
            ariaLabelForShimmer="Loading employee directory"
            ariaLabelForGrid="Employee directory data states"
          />
        </Stack>
      </Stack>
    </ShowcaseSection>
  );
};
