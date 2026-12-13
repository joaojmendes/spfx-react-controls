import * as React from "react";

import {
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
  Badge,
  Body1,
  Button,
  Divider,
  Subtitle1,
  partitionAvatarGroupItems,
  tokens,
} from "@fluentui/react-components";

import { Card } from "../Card";
import { IEvent } from "./models/IEvents";
import { IEventDetailsPopoverStrings } from "./models/IStrings";
import { RenderLabel } from "../RenderLabel";
import { Stack as Stack } from "../Stack";
import { css } from "@emotion/css";
import { useCalendarStrings } from "../../hooks/useLocalizationStrings";
import type { Locale } from "date-fns";
import { formatCalendarEventDate } from "./calendarControlUtils";

export interface IEventDetailsPopoverProps {
  event: IEvent;
  // Optional strings prop for localization
  strings?: IEventDetailsPopoverStrings;
  locale: Locale;
  timeZone: string;
}

const PADDING_LEFT = "32px";

const useStyles = (_props?: IEvent) => {
  const styles = {
    banner: css({
      display: "flex",
      justifyContent: "center",
      alignContent: "center",
      alignItems: "center",
      padding: `0px 10px 0px 10px`,
    }),
    fieldContainer: css({
      paddingLeft: PADDING_LEFT,
    }),
    title: css({
      lineClamp: 2,
      overflow: "hidden",
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      wordBreak: "break-word",
      WebkitLineClamp: 2,
    }),
    cardTopBoder: css({
      width: "15px",
      height: "15px",
      minWidth: "15px",
      borderRadius: tokens.borderRadiusCircular,
      backgroundColor:
        _props?.color || _props?.hexColor || tokens.colorBrandBackground2,
    }),
  };

  return { styles };
};

const RenderProperty: React.FC<{
  fieldLabel: string;
  fieldValue: string;
  icon: JSX.Element | string;
}> = ({ fieldLabel, fieldValue, icon }) => {
  return (
    <Stack>
      <RenderLabel label={fieldLabel} icon={icon} />
      <Stack paddingLeft={PADDING_LEFT}>
        <Body1>{fieldValue}</Body1>
      </Stack>
    </Stack>
  );
};

export const EventDetailsPopover: React.FunctionComponent<
  IEventDetailsPopoverProps
> = (props: React.PropsWithChildren<IEventDetailsPopoverProps>) => {
  const { event, strings: propStrings, locale, timeZone } = props;
  const calendarStrings = useCalendarStrings();
  const strings = propStrings ?? calendarStrings.eventDetailsPopover;
  const { title, start, end, location, category, attendees, weblink } = event;
  const { styles } = useStyles(event);
  const formatedStartDate = formatCalendarEventDate(
    start,
    timeZone,
    "PPp",
    locale,
  );
  const formatedEndDate = formatCalendarEventDate(end, timeZone, "PPp", locale);

  const partitionedItems = partitionAvatarGroupItems({
    items: attendees?.map((attendee) => attendee.id) || [],
  });

  const getAttendee = React.useCallback(
    (id: string) => {
      return attendees?.find((attendee) => attendee.id === id) || undefined;
    },
    [attendees],
  );

  const RenderAttendees = React.useCallback((): JSX.Element => {
    return (
      <Stack>
        <RenderLabel label={strings.attendees} icon={"ph:users-three"} />
        <Stack paddingLeft={PADDING_LEFT}>
          <AvatarGroup layout="stack">
            {partitionedItems.inlineItems.map((id) => (
              <AvatarGroupItem
                name={getAttendee(id)?.name}
                key={id}
                image={{ src: getAttendee(id)?.imageUrl }}
              />
            ))}
            {partitionedItems.overflowItems && (
              <AvatarGroupPopover>
                {partitionedItems.overflowItems.map((id) => (
                  <AvatarGroupItem
                    name={getAttendee(id)?.name}
                    key={id}
                    image={{ src: getAttendee(id)?.imageUrl }}
                  />
                ))}
              </AvatarGroupPopover>
            )}
          </AvatarGroup>
        </Stack>
      </Stack>
    );
  }, [partitionedItems, getAttendee, strings.attendees]);

  return (
    <>
      <Card
        appearance="subtle"
        padding="m"
        paddingTop="0px"
        width="250px"
        cardHeaderClassName={css({
          padding: 0,
        })}
        cardBody={
          <Stack rowGap="10px">
            <div className={styles.banner}>
              <Subtitle1 className={styles.title}>{title}</Subtitle1>
            </div>
            <Divider />
            <Stack
              direction="horizontal"
              justifyContent="space-between"
              width={"100%"}
            >
              <div className={styles.cardTopBoder} />
              {category && (
                <Stack
                  direction="horizontal"
                  justifyContent="flex-end"
                  width={"100%"}
                >
                  <Badge appearance="filled">{category}</Badge>
                </Stack>
              )}
            </Stack>
            <RenderProperty
              fieldLabel={strings.start}
              fieldValue={formatedStartDate}
              icon={"mingcute:time-line"}
            />
            <RenderProperty
              fieldLabel={strings.end}
              fieldValue={formatedEndDate}
              icon={"mingcute:time-line"}
            />
            <RenderProperty
              fieldLabel={strings.location}
              fieldValue={location as string}
              icon={"mingcute:location-line"}
            />
            <RenderAttendees />
          </Stack>
        }
        cardFooterContent={
          <Stack direction="horizontal" justifyContent="flex-end" width="100%">
            <Button
              appearance="subtle"
              onClick={() => {
                window.open(weblink, "_blank");
              }}
            >
              {strings.details}
            </Button>
          </Stack>
        }
      />
    </>
  );
};
