import React, { useMemo, useState } from "react";
import { Badge, tokens } from "@fluentui/react-components";
import {
  FieldCollectionData,
  FieldCollectionDataFieldType,
  Stack,
  TypographyControl,
} from "@spteck/spfx-react-controls";
import type { IFieldCollectionDataField } from "@spteck/spfx-react-controls";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { fieldCollectionDataProps } from "../../data/componentProps";
import {
  fieldCollectionDataDrawerCode,
  fieldCollectionDataInlineCode,
} from "../../data/fieldCollectionDataShowcaseCodeSamples";

interface IServiceItem {
  name: string;
  owner: string;
  environment: string;
  documentationUrl: string;
  active: boolean;
}

interface INotificationChannelItem {
  name: string;
  target: string;
  severity: string;
  enabled: boolean;
}

const serviceFields: IFieldCollectionDataField<IServiceItem>[] = [
  {
    id: "name",
    label: "Service",
    type: FieldCollectionDataFieldType.Text,
    required: true,
    minWidth: 180,
  },
  {
    id: "owner",
    label: "Owner",
    type: FieldCollectionDataFieldType.Text,
    required: true,
    minWidth: 180,
  },
  {
    id: "environment",
    label: "Environment",
    type: FieldCollectionDataFieldType.Select,
    minWidth: 160,
    options: [
      { key: "production", text: "Production" },
      { key: "staging", text: "Staging" },
      { key: "development", text: "Development" },
    ],
  },
  {
    id: "documentationUrl",
    label: "Documentation",
    type: FieldCollectionDataFieldType.Url,
    minWidth: 240,
  },
  {
    id: "active",
    label: "Active",
    type: FieldCollectionDataFieldType.Boolean,
    width: 90,
  },
];

const notificationFields: IFieldCollectionDataField<INotificationChannelItem>[] = [
  {
    id: "name",
    label: "Channel",
    type: FieldCollectionDataFieldType.Text,
    required: true,
  },
  {
    id: "target",
    label: "Target",
    type: FieldCollectionDataFieldType.Text,
    required: true,
    placeholder: "Email, queue, or webhook",
  },
  {
    id: "severity",
    label: "Minimum severity",
    type: FieldCollectionDataFieldType.Select,
    options: [
      { key: "information", text: "Information" },
      { key: "warning", text: "Warning" },
      { key: "critical", text: "Critical" },
    ],
  },
  {
    id: "enabled",
    label: "Enabled",
    type: FieldCollectionDataFieldType.Boolean,
  },
];

const initialServices: IServiceItem[] = [
  {
    name: "Identity",
    owner: "Adele Vance",
    environment: "production",
    documentationUrl: "https://learn.microsoft.com/entra/",
    active: true,
  },
  {
    name: "Orders API",
    owner: "Alex Wilber",
    environment: "production",
    documentationUrl: "https://learn.microsoft.com/azure/",
    active: true,
  },
  {
    name: "Search indexing",
    owner: "Megan Bowen",
    environment: "staging",
    documentationUrl: "https://learn.microsoft.com/azure/search/",
    active: false,
  },
];

const initialNotificationChannels: INotificationChannelItem[] = [
  {
    name: "Operations",
    target: "ops@example.com",
    severity: "warning",
    enabled: true,
  },
  {
    name: "Security",
    target: "security@example.com",
    severity: "information",
    enabled: true,
  },
];

export const FieldCollectionDataShowcase: React.FC = () => {
  const [services, setServices] = useState<IServiceItem[]>(initialServices);
  const [channels, setChannels] = useState<INotificationChannelItem[]>(
    initialNotificationChannels,
  );
  const [lastSavedCollection, setLastSavedCollection] = useState(
    "No changes saved yet.",
  );

  const activeServiceCount = useMemo(
    () => services.filter((service) => service.active).length,
    [services],
  );

  const handleServicesChange = (nextServices: IServiceItem[]): void => {
    setServices(nextServices);
    setLastSavedCollection(
      `Service catalogue saved: ${nextServices.length} items.`,
    );
  };

  const handleChannelsChange = (nextChannels: INotificationChannelItem[]): void => {
    setChannels(nextChannels);
    setLastSavedCollection(
      `Notification channels saved: ${nextChannels.length} items.`,
    );
  };

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="FieldCollectionData"
        description="A Fluent 2 schema-driven collection editor for creating, validating, searching, sorting, paging, and saving structured rows."
        badge="New"
      />

      <ShowcaseSection
        title="Drawer editor"
        description="Keep a compact summary in the page and open a full editable collection drawer. Supports required fields, URL validation, select values, booleans, search, paging, duplicate, delete, and drag-and-drop ordering."
        properties={fieldCollectionDataProps}
        code={fieldCollectionDataDrawerCode}
      >
        <Stack
          direction="vertical"
          gap="m"
          padding="m"
          width="100%"
          background={tokens.colorNeutralBackground2}
          style={{
            boxSizing: "border-box",
            borderRadius: tokens.borderRadiusLarge,
          }}
        >
          <FieldCollectionData<IServiceItem>
            label="Service catalogue"
            description="Manage the external services and documentation used by this solution."
            panelHeader="Manage services"
            panelDescription="Changes remain in the drawer until Save is selected."
            manageButtonLabel="Edit services"
            fields={serviceFields}
            value={services}
            onChange={handleServicesChange}
            allowReorder
            allowDuplicate
            searchable
            pageSize={4}
            drawerSize="full"
            createItem={() => ({
              name: "",
              owner: "",
              environment: "development",
              documentationUrl: "",
              active: true,
            })}
            renderSummary={() => (
              <Stack direction="horizontal" gap="s" alignItems="center">
                <Badge appearance="outline" color="success">
                  {activeServiceCount} active
                </Badge>
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground3}
                >
                  {services.length} configured services
                </TypographyControl>
              </Stack>
            )}
          />
          <TypographyControl
            fontSize="xs"
            color={tokens.colorNeutralForeground3}
          >
            {lastSavedCollection}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Inline editor"
        description="Render the same validated editor directly in the page for small configuration collections. Drag the handle to reorder channels."
        code={fieldCollectionDataInlineCode}
      >
        <Stack
          padding="m"
          width="100%"
          background={tokens.colorNeutralBackground2}
          style={{
            boxSizing: "border-box",
            borderRadius: tokens.borderRadiusLarge,
          }}
        >
          <FieldCollectionData<INotificationChannelItem>
            fields={notificationFields}
            value={channels}
            onChange={handleChannelsChange}
            presentation="inline"
            searchable={false}
            allowDuplicate={false}
            allowReorder
            pageSize={5}
            createItem={() => ({
              name: "",
              target: "",
              severity: "warning",
              enabled: true,
            })}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};

export default FieldCollectionDataShowcase;
