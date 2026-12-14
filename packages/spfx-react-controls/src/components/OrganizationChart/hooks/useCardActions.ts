import { useLogging } from '../../../hooks/useLogging';
import { ErrorType } from '../../../types/loggingTypes';
import {
  IManager,
  IOrganizationNode,
  IUserProfile,
} from "../models/IUserData";

import { ECardActions } from "../constants/ECardActions";
import { sanitizeUserData } from "./useUtils";
import { useCallback } from "react";

export interface IUseCardActionsProps {
  person: IOrganizationNode | IManager | IUserProfile;
}

export interface IUseCardActionsResult {
  executeAction: (action: string) => void;
}

export const useCardActions = ({
  person,
}: IUseCardActionsProps): IUseCardActionsResult => {
  const { info, error: logError } = useLogging('OrganizationChart');
  const startTeamsChat = useCallback(
    (person: IOrganizationNode | IManager | IUserProfile) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error("No email address available for chat");
        }

        const teamsUrl = `https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(
          email
        )}`;
        window.open(teamsUrl, "_blank");

        info("Teams chat initiated", sanitizeUserData({
            operation: "startTeamsChat",
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }));
      } catch (caughtError) {
        logError("Failed to initiate Teams chat", caughtError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "chatWithUser",
            userId: person.id,
            displayName: person.displayName,
            userPrincipalName: person.userPrincipalName,
            errorMessage: (caughtError as Error)?.message,
          }));
      }
    },
    [info, logError]
  );

  const sendEmail = useCallback(
    (person: IOrganizationNode | IManager | IUserProfile) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error("No email address available");
        }

        const subject = encodeURIComponent(`Message for ${person.displayName}`);
        const mailtoUrl = `mailto:${email}?subject=${subject}`;
        window.location.href = mailtoUrl;

        info("Email compose initiated", sanitizeUserData({
            operation: "sendEmail",
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }));
      } catch (caughtError) {
        logError("Failed to send email", caughtError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "sendEmail",
            userId: person.id,
            displayName: person.displayName,
            userPrincipalName: person.userPrincipalName,
            errorMessage: (caughtError as Error)?.message,
          }));
      }
    },
    [info, logError]
  );

  const callPerson = useCallback(
    (person: IOrganizationNode | IManager | IUserProfile) => {
      let phoneNumber: string | undefined;

      try {
        if ("mobilePhone" in person && person.mobilePhone) {
          phoneNumber = person.mobilePhone;
        }

        if (
          !phoneNumber &&
          "businessPhones" in person &&
          person.businessPhones &&
          person.businessPhones.length > 0
        ) {
          phoneNumber = person.businessPhones[0];
        }

        if (!phoneNumber) {
          throw new Error("No phone number available for this person");
        }

        const cleanPhone = phoneNumber.replace(/[^0-9+]/g, "");
        const teamsCallUrl = `https://teams.microsoft.com/l/call/0/0?users=${encodeURIComponent(
          person.mail || person.userPrincipalName || ""
        )}`;

        try {
          window.open(teamsCallUrl, "_blank");
        } catch {
          window.location.href = `tel:${cleanPhone}`;
        }

        info("Phone call initiated", sanitizeUserData({
            operation: "makeCall",
            userId: person.id,
            displayName: person.displayName,
            hasPhoneNumber: Boolean(phoneNumber),
            callMethod: "teams",
          }));
      } catch (caughtError) {
        logError("Failed to initiate phone call", caughtError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "callPerson",
            userId: person.id,
            displayName: person.displayName,
            hasPhone: Boolean(phoneNumber),
            errorMessage: (caughtError as Error)?.message,
          }));
      }
    },
    [info, logError]
  );

  const startVideoCall = useCallback(
    (person: IOrganizationNode | IManager | IUserProfile) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error("No email address available for video call");
        }

        const teamsVideoUrl = `https://teams.microsoft.com/l/call/0/0?users=${encodeURIComponent(
          email
        )}&withVideo=true`;
        window.open(teamsVideoUrl, "_blank");

        info("Video call initiated", sanitizeUserData({
            operation: "startVideoCall",
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }));
      } catch (caughtError) {
        logError("Failed to start video call", caughtError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "videoCall",
            userId: person.id,
            displayName: person.displayName,
            userPrincipalName: person.userPrincipalName,
            errorMessage: (caughtError as Error)?.message,
          }));
      }
    },
    [info, logError]
  );

  const openLinkedIn = useCallback(
    (person: IOrganizationNode | IManager | IUserProfile) => {
      try {
        const name = encodeURIComponent(person.displayName);
        let company = "";

        if ("companyName" in person && person.companyName) {
          company = encodeURIComponent(person.companyName);
        }

        let linkedInUrl = `https://www.linkedin.com/search/results/people/?keywords=${name}`;
        if (company) {
          linkedInUrl += `%20${company}`;
        }

        window.open(linkedInUrl, "_blank");

        info("LinkedIn search initiated", sanitizeUserData({
            operation: "openLinkedIn",
            userId: person.id,
            displayName: person.displayName,
            hasCompany: Boolean(company),
          }));
      } catch (caughtError) {
        logError("Failed to open LinkedIn", caughtError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "openLinkedIn",
            userId: person.id,
            displayName: person.displayName,
            errorMessage: (caughtError as Error)?.message,
          }));
      }
    },
    [info, logError]
  );

  const executeAction = useCallback(
    (action: string) => {
      if (!person) {
        logError("No person data available for action", new Error("Person data is required"), ErrorType.SYSTEM, sanitizeUserData({ operation: "executeAction", action }));
        return;
      }

      switch (action) {
        case ECardActions.Chat:
          startTeamsChat(person);
          break;
        case ECardActions.Mail:
          sendEmail(person);
          break;
        case ECardActions.Call:
          callPerson(person);
          break;
        case ECardActions.Video:
          startVideoCall(person);
          break;
        case ECardActions.LinkedIn:
          openLinkedIn(person);
          break;
        default:
          logError("Unknown action requested", new Error(`Unknown action: ${action}`), ErrorType.SYSTEM, sanitizeUserData({
              operation: "executeAction",
              action,
              userId: person.id,
              displayName: person.displayName,
            }));
          break;
      }
    },
    [
      person,
      startTeamsChat,
      sendEmail,
      callPerson,
      startVideoCall,
      openLinkedIn,
      logError,
    ]
  );

  return {
    executeAction,
  };
};
