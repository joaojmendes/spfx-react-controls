import React, { useState } from 'react';
import {
  ContentTypePicker,
  ContentTypesOrderBy,
  StackV2,
  TypographyControl,
  type IContentTypePickerOption,
} from '@spteck/spfx-react-controls';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { contentTypePickerProps } from '../../data/componentProps';
import {
  contentTypePickerCode,
  libraryContentTypePickerCode,
} from '../../data/pickerShowcaseCodeSamples';
import {
  MOCK_CONTENT_TYPE_LIBRARY_ID,
  mockLoadContentTypes,
} from '../../data/pickerMockData';

export function ContentTypePickerSamples(): React.ReactElement {
  const [selectedTypes, setSelectedTypes] = useState<IContentTypePickerOption[]>([]);

  return (
    <>
      <ShowcaseSection
        title="ContentTypePicker — site"
        description="Select a site content type. The sample uses a mock SharePoint catalog."
        properties={contentTypePickerProps}
        code={contentTypePickerCode}
      >
        <ContentTypePicker
          label="Site content type"
          placeholder="Search content types"
          includeHidden={false}
          orderBy={ContentTypesOrderBy.Name}
          loadContentTypes={mockLoadContentTypes}
          showBlankOption
        />
      </ShowcaseSection>
      <ShowcaseSection
        title="ContentTypePicker — library"
        description="Select multiple content types assigned to a sample document library."
        code={libraryContentTypePickerCode}
      >
        <StackV2 gap="s">
          <ContentTypePicker
            listId={MOCK_CONTENT_TYPE_LIBRARY_ID}
            label="Library content types"
            placeholder="Search library content types"
            multiSelect
            selectedOptions={selectedTypes}
            onSelectionChange={setSelectedTypes}
            loadContentTypes={mockLoadContentTypes}
          />
          {selectedTypes.length > 0 && (
            <TypographyControl fontSize="s">
              {selectedTypes.map(({ contentType }) => contentType.Id.StringValue).join(', ')}
            </TypographyControl>
          )}
        </StackV2>
      </ShowcaseSection>
    </>
  );
}
