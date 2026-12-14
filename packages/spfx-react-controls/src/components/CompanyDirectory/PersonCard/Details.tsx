import * as React from "react";

import { Badge, Divider } from "@fluentui/react-components";

import { IPersonCardProps } from "./PersonCard";
import { Icon } from "@iconify/react";
import {
  LocationRegular,
  PhoneRegular
} from "@fluentui/react-icons";
import { RenderAttribute } from "../RenderAttribute";
import { Stack as Stack } from '../../Stack';
 
import { usePersonCardStyles } from "./usePersonCardStyles";
import { useCompanyDirectoryStrings } from '../../../hooks/useLocalizationStrings';

export const Details: React.FunctionComponent<IPersonCardProps> = (
  props: React.PropsWithChildren<IPersonCardProps>
) => {
  const strings = useCompanyDirectoryStrings();
  const { person, showDetails } = props;
  const {   phone,   department, location, userType } = person;
 
  const { styles } = usePersonCardStyles( );

  if (!showDetails) return null;

  return (
    <>
      {showDetails && (
        <Stack>
          {/*  <RenderAttribute
            label={strings.email}
            value={
              mail ? (
                <Link 
                  onClick={handleEmailClick(mail)}
                  className={styles.linkTruncate}
                >
                  {mail}
                </Link>
              ) : (
                mail
              )
            }
            icon={<MailRegular className={styles.icon} />}
          />
 */}
          {/*   <RenderAttribute
            label={strings.phone}
            value={
              phone ? (
                <Link
                  href={`tel:${phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={styles.linkTruncate}
                >
                  {phone}
                </Link>
              ) : (
                phone
              )
            }
            icon={<PhoneRegular className={styles.icon} />}
          /> */}
          <Divider style={{ paddingBottom: "8px" }} />

          <Stack
            direction="horizontal"
            gap="5px"
            alignItems="start"
            justifyContent="space-between"
          >
            <RenderAttribute
              label={strings.department}
              value={department}
              icon={
                <Icon icon="mingcute:department-line" className={styles.icon} />
              }
            />
            {userType === "Guest" ? (
              <Badge color="warning" size="medium">
                {userType}
              </Badge>
            ) : null}
          </Stack>

          <Divider style={{ opacity: 0.4, paddingBottom: "8px" }} />
          <RenderAttribute
            label={strings.location}
            value={location}
            icon={<LocationRegular className={styles.icon} />}
          />
              <RenderAttribute
            label={strings.phone}
            value={
              phone  
            }
            icon={<PhoneRegular className={styles.icon} />}
          />  
        </Stack>
      )}
    </>
  );
};
