import React from 'react';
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
import { useControlPropsStyles } from './useControlPropsStyles';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';

/* ─── Public interfaces ─── */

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
  /** When the type references a custom interface/enum, include its definition here */
  interfaceDefinition?: IInterfaceDefinition;
}

/** A titled group of property definitions, used for compound controls. */
export interface IPropertyGroup {
  title: string;
  properties: IPropertyDefinition[];
}

export interface ControlPropsProps {
  properties: IPropertyDefinition[];
  additionalProperties?: IPropertyGroup[];
}

/* ─── Helpers ─── */

/** Recursively collect all unique interface definitions from a property list. */
const collectInterfaces = (properties: (IPropertyDefinition | IInterfaceProperty)[]): IInterfaceDefinition[] => {
  const map = new Map<string, IInterfaceDefinition>();

  const walk = (props: (IPropertyDefinition | IInterfaceProperty)[]) => {
    for (const p of props) {
      if (p.interfaceDefinition && !map.has(p.interfaceDefinition.name)) {
        map.set(p.interfaceDefinition.name, p.interfaceDefinition);
        // recurse into nested interfaces
        walk(p.interfaceDefinition.properties);
      }
    }
  };

  walk(properties);
  return Array.from(map.values());
};

/* ─── InterfaceTable ─── */

const InterfaceTable: React.FC<{
  definition: IInterfaceDefinition;
  styles: ReturnType<typeof useControlPropsStyles>;
}> = ({ definition, styles }) => {
  const keyword = definition.kind === 'enum' ? 'enum' : 'interface';

  return (
    <Stack direction="vertical" gap="s" className={styles.interfaceSection}>
      <TypographyControl
        fontSize="s"
        fontWeight="semibold"
        color={tokens.colorBrandForeground1}
        style={{ fontFamily: tokens.fontFamilyMonospace }}
      >
        {keyword} {definition.name}
      </TypographyControl>
      <Table size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Property</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Type</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Required</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Description</TypographyControl></TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {definition.properties.map((p) => (
            <TableRow key={p.name}>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  fontWeight="semibold"
                  color={tokens.colorBrandForeground1}
                  style={{ fontFamily: tokens.fontFamilyMonospace, wordBreak: 'break-word' }}
                >
                  {p.name}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground2}
                  style={{ fontFamily: tokens.fontFamilyMonospace, wordBreak: 'break-word' }}
                >
                  {p.type}
                </TypographyControl>
              </TableCell>
              <TableCell>
                {p.required ? (
                  <Badge appearance="filled" color="important" size="small">required</Badge>
                ) : (
                  <Badge appearance="tint" color="informative" size="small">optional</Badge>
                )}
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs">{p.description || '\u2014'}</TypographyControl>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Stack>
  );
};

/* ─── ControlProps ─── */

export const ControlProps: React.FC<ControlPropsProps> = ({ properties, additionalProperties }) => {
  const styles = useControlPropsStyles();

  // Collect all referenced interfaces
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

      {/* Main props table */}
      <Table size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Property</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Type</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Required</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Default</TypographyControl></TableHeaderCell>
            <TableHeaderCell><TypographyControl fontSize="xs" fontWeight="semibold">Description</TypographyControl></TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {properties.map((prop) => (
            <TableRow key={prop.name}>
              <TableCell>
                <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorBrandForeground1} style={{ fontFamily: tokens.fontFamilyMonospace, wordBreak: 'break-word' }}>
                  {prop.name}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2} style={{ fontFamily: tokens.fontFamilyMonospace, wordBreak: 'break-word' }}>
                  {prop.type}
                </TypographyControl>
              </TableCell>
              <TableCell>
                {prop.required ? (
                  <Badge appearance="filled" color="important" size="small">required</Badge>
                ) : (
                  <Badge appearance="tint" color="informative" size="small">optional</Badge>
                )}
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} style={{ fontFamily: tokens.fontFamilyMonospace }}>
                  {prop.defaultValue || '\u2014'}
                </TypographyControl>
              </TableCell>
              <TableCell>
                <TypographyControl fontSize="xs">{prop.description || '\u2014'}</TypographyControl>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Additional prop groups for compound controls */}
      {(additionalProperties ?? []).map((group) => (
        <Stack key={group.title} direction="vertical" gap="s" style={{ marginTop: tokens.spacingVerticalL }}>
          <TypographyControl
            fontSize="s"
            fontWeight="semibold"
            color={tokens.colorBrandForeground1}
            style={{ fontFamily: tokens.fontFamilyMonospace }}
          >
            {group.title}
          </TypographyControl>
          <ControlProps properties={group.properties} />
        </Stack>
      ))}

      {/* Separate table for each referenced interface */}
      {interfaces.length > 0 && (
        <Stack direction="vertical" gap="l" style={{ marginTop: tokens.spacingVerticalL }}>
          {interfaces.map((def) => (
            <InterfaceTable key={def.name} definition={def} styles={styles} />
          ))}
        </Stack>
      )}
    </Stack>
  );
};
