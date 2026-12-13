// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { useCallback } from 'react';

import { useLogging } from '../../hooks/useLogging';
import { sanitizeUserData } from './useManagerColor';
import type { TPersonCardActionName } from '../../models/TPersonCardActionName';
import type { IPerson } from '../../models/IPerson';

export interface IUseCardActionsProps {
  person: IPerson;
}

export interface IUseCardActionsResult {
  executeAction: (action: TPersonCardActionName) => void;
}

/**
 * Hook to handle card actions for person cards (source widget
 * `useCardActions`): Teams chat, mailto, Teams call and LinkedIn deep links.
 */
export const useCardActions = ({
  person,
}: IUseCardActionsProps): IUseCardActionsResult => {
  const { info, error: logError } = useLogging('useCardActions');

  const startTeamsChat = useCallback(
    (person: IPerson) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error('No email address available for chat');
        }

        const teamsUrl = `https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(
          email,
        )}`;
        window.open(teamsUrl, '_blank');

        info(
          'Teams chat initiated',
          sanitizeUserData({
            operation: 'startTeamsChat',
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }),
        );
      } catch (caught) {
        logError(
          'Failed to initiate Teams chat',
          caught as Error,
        );
      }
    },
    [info, logError],
  );

  const sendEmail = useCallback(
    (person: IPerson) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error('No email address available');
        }

        const subject = encodeURIComponent(`Message for ${person.displayName}`);
        const mailtoUrl = `mailto:${email}?subject=${subject}`;
        window.location.href = mailtoUrl;

        info(
          'Email compose initiated',
          sanitizeUserData({
            operation: 'sendEmail',
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }),
        );
      } catch (caught) {
        logError('Failed to send email', caught as Error);
      }
    },
    [info, logError],
  );

  const callPerson = useCallback(
    (person: IPerson) => {
      let phoneNumber: string | undefined;

      try {
        if (person.mobilePhone) {
          phoneNumber = person.mobilePhone;
        }

        if (
          !phoneNumber &&
          person.businessPhones &&
          person.businessPhones.length > 0
        ) {
          phoneNumber = person.businessPhones[0];
        }

        if (!phoneNumber) {
          throw new Error('No phone number available for this person');
        }

        const cleanPhone = phoneNumber.replace(/[^0-9+]/g, '');
        const teamsCallUrl = `https://teams.microsoft.com/l/call/0/0?users=${encodeURIComponent(
          person.mail || person.userPrincipalName || '',
        )}`;

        try {
          window.open(teamsCallUrl, '_blank');
        } catch {
          window.location.href = `tel:${cleanPhone}`;
        }

        info(
          'Phone call initiated',
          sanitizeUserData({
            operation: 'makeCall',
            userId: person.id,
            displayName: person.displayName,
            hasPhoneNumber: Boolean(phoneNumber),
            callMethod: 'teams',
          }),
        );
      } catch (caught) {
        logError('Failed to make call', caught as Error);
      }
    },
    [info, logError],
  );

  const startVideoCall = useCallback(
    (person: IPerson) => {
      try {
        const email = person.mail || person.userPrincipalName;
        if (!email) {
          throw new Error('No email address available for video call');
        }

        const teamsVideoUrl = `https://teams.microsoft.com/l/call/0/0?users=${encodeURIComponent(
          email,
        )}&withVideo=true`;
        window.open(teamsVideoUrl, '_blank');

        info(
          'Video call initiated',
          sanitizeUserData({
            operation: 'startVideoCall',
            userId: person.id,
            displayName: person.displayName,
            hasEmail: Boolean(email),
          }),
        );
      } catch (caught) {
        logError('Failed to start video call', caught as Error);
      }
    },
    [info, logError],
  );

  const openLinkedIn = useCallback(
    (person: IPerson) => {
      try {
        const name = encodeURIComponent(person.displayName);
        let company = '';

        if (person.companyName) {
          company = encodeURIComponent(person.companyName);
        }

        let linkedInUrl = `https://www.linkedin.com/search/results/people/?keywords=${name}`;
        if (company) {
          linkedInUrl += `%20${company}`;
        }

        window.open(linkedInUrl, '_blank');

        info(
          'LinkedIn search initiated',
          sanitizeUserData({
            operation: 'openLinkedIn',
            userId: person.id,
            displayName: person.displayName,
            hasCompany: Boolean(company),
          }),
        );
      } catch (caught) {
        logError('Failed to open LinkedIn', caught as Error);
      }
    },
    [info, logError],
  );

  const executeAction = useCallback(
    (action: TPersonCardActionName) => {
      if (!person) {
        logError(
          'No person data available for action',
          new Error('Person data is required'),
        );
        return;
      }

      switch (action) {
        case 'chat':
          startTeamsChat(person);
          break;
        case 'mail':
          sendEmail(person);
          break;
        case 'call':
          callPerson(person);
          break;
        case 'video':
          startVideoCall(person);
          break;
        case 'linkedin':
          openLinkedIn(person);
          break;
        default:
          logError(
            'Unknown action requested',
            new Error(`Unknown action: ${action}`),
          );
          break;
      }
    },
    [person, startTeamsChat, sendEmail, callPerson, startVideoCall, openLinkedIn, logError],
  );

  return {
    executeAction,
  };
};