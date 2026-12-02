import * as React from 'react';
import {
  Badge,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  tokens,
} from '@fluentui/react-components';
import { Stack } from '@spteck/spfx-react-controls/stack';
import { TypographyControl } from '@spteck/spfx-react-controls/typography-control';
import { useControlPropsStyles, type IControlPropsStyles } from './useControlPropsStyles';

export interface IInterfaceProperty {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
  interfaceDefinition?: IInterfaceDefinition;
}

export interface IInterfaceDefinition {
  name: string;
  kind?: 'interface' | 'enum';
  properties: IInterfaceProperty[];
}

export interface IPropertyDefinition {
  name: string;
  type: string;
  required?: boolean;
  defaultValue?: string;
  description?: string;
  interfaceDefinition?: IInterfaceDefinition;
}

export interface IPropertyGroup {
  title: string;
  properties: IPropertyDefinition[];
}

export interface IControlPropsProps {
  properties: IPropertyDefinition[];
  additionalProperties?: IPropertyGroup[];
}

const collectInterfaces = (
  properties: ReadonlyArray<IPropertyDefinition | IInterfaceProperty>,
): IInterfaceDefinition[] => {
  const map = new Map<string, IInterfaceDefinition>();

  const walk = (props: ReadonlyArray<IPropertyDefinition | IInterfaceProperty>): void => {
    for (const prop of props) {
      const definition = prop.interfaceDefinition;
      if (definition && !map.has(definition.name)) {
        map.set(definition.name, definition);
        walk(definition.properties);
      }
    }
  };

  walk(properties);
  return Array.from(map.values());
};

const monospace = { fontFamily: tokens.fontFamilyMonospace } as const;

interface IInterfaceTableProps {
  definition: IInterfaceDefinition;
  styles: IControlPropsStyles;
}

const InterfaceTable: React.FC<IInterfaceTableProps> = ({ definition, styles }) => {
  const keyword = definition.kind === 'enum' ? 'enum' : 'interface';

  return (
    <Stack direction="vertical" gap="s" className={styles.interfaceSection}>
      <TypographyControl
        fontSize="s"
        fontWeight="semibold"
        color={tokens.colorBrandForeground1}
        style={monospace}
      >
        {`${keyword} ${definition.name}`}
      </TypographyControl>
      <Table size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Property</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Type</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Required</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Description</TypographyControl>
            </TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {definition.properties.map((property) => (
            <TableRow key={property.name}>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  fontWeight="semibold"
                  color={tokens.colorBrandForeground1}
                  style={monospace}
                >
                  {property.name}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground2}
                  style={{ ...monospace, wordBreak: 'break-word' }}
                >
                  {property.type}
                </TypographyControl>
              </TableCell>
              <TableCell>
                {property.required ? (
                  <Badge appearance="filled" color="important" size="small">required</Badge>
                ) : (
                  <Badge appearance="tint" color="informative" size="small">optional</Badge>
                )}
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs">{property.description ?? '\u2014'}</TypographyControl>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Stack>
  );
};

export const ControlProps: React.FC<IControlPropsProps> = ({ properties, additionalProperties }) => {
  const styles = useControlPropsStyles();
  const interfaces = React.useMemo(
    () =>
      collectInterfaces([
        ...properties,
        ...(additionalProperties ?? []).reduce<IPropertyDefinition[]>(
          (all, group) => all.concat(group.properties),
          [],
        ),
      ]),
    [properties, additionalProperties],
  );

  return (
    <Stack direction="vertical" className={styles.container}>
      <Divider style={{ marginBottom: 16 }} />

      <Table size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Property</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Type</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Required</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Default</TypographyControl>
            </TableHeaderCell>
            <TableHeaderCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">Description</TypographyControl>
            </TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {properties.map((property) => (
            <TableRow key={property.name}>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  fontWeight="semibold"
                  color={tokens.colorBrandForeground1}
                  style={monospace}
                >
                  {property.name}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground2}
                  style={{ ...monospace, wordBreak: 'break-word' }}
                >
                  {property.type}
                </TypographyControl>
              </TableCell>
              <TableCell>
                {property.required ? (
                  <Badge appearance="filled" color="important" size="small">required</Badge>
                ) : (
                  <Badge appearance="tint" color="informative" size="small">optional</Badge>
                )}
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} style={monospace}>
                  {property.defaultValue ?? '\u2014'}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs">{property.description ?? '\u2014'}</TypographyControl>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {(additionalProperties ?? []).map((group) => (
        <Stack key={group.title} direction="vertical" gap="s" style={{ marginTop: tokens.spacingVerticalL }}>
          <TypographyControl
            fontSize="s"
            fontWeight="semibold"
            color={tokens.colorBrandForeground1}
            style={monospace}
          >
            {group.title}
          </TypographyControl>
          <ControlProps properties={group.properties} />
        </Stack>
      ))}

      {interfaces.length > 0 ? (
        <Stack direction="vertical" gap="l" style={{ marginTop: tokens.spacingVerticalL }}>
          {interfaces.map((definition) => (
            <InterfaceTable key={definition.name} definition={definition} styles={styles} />
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
};
