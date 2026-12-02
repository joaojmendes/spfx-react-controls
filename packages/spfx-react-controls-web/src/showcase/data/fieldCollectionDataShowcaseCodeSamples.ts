export const fieldCollectionDataDrawerCode = `import { useState } from 'react';
import {
  FieldCollectionData,
  FieldCollectionDataFieldType,
} from '@spteck/spfx-react-controls';
import type { IFieldCollectionDataField } from '@spteck/spfx-react-controls';

interface ServiceItem {
  name: string;
  owner: string;
  environment: string;
  documentationUrl: string;
  active: boolean;
}

const fields: IFieldCollectionDataField<ServiceItem>[] = [
  { id: 'name', label: 'Service', type: FieldCollectionDataFieldType.Text, required: true },
  { id: 'owner', label: 'Owner', type: FieldCollectionDataFieldType.Text, required: true },
  {
    id: 'environment',
    label: 'Environment',
    type: FieldCollectionDataFieldType.Select,
    options: [
      { key: 'production', text: 'Production' },
      { key: 'staging', text: 'Staging' },
      { key: 'development', text: 'Development' },
    ],
  },
  {
    id: 'documentationUrl',
    label: 'Documentation',
    type: FieldCollectionDataFieldType.Url,
  },
  { id: 'active', label: 'Active', type: FieldCollectionDataFieldType.Boolean },
];

const [services, setServices] = useState<ServiceItem[]>(initialServices);

<FieldCollectionData<ServiceItem>
  label="Service catalogue"
  description="Manage the services consumed by this solution."
  panelHeader="Manage services"
  manageButtonLabel="Edit services"
  fields={fields}
  value={services}
  onChange={setServices}
  allowReorder
  allowDuplicate
  searchable
  pageSize={4}
/>;`;

export const fieldCollectionDataInlineCode = `const [channels, setChannels] = useState<ChannelItem[]>(initialChannels);

<FieldCollectionData<ChannelItem>
  fields={channelFields}
  value={channels}
  onChange={setChannels}
  presentation="inline"
  searchable={false}
  allowDuplicate={false}
  allowReorder
  createItem={() => ({
    name: '',
    channel: '',
    enabled: true,
  })}
/>;`;
