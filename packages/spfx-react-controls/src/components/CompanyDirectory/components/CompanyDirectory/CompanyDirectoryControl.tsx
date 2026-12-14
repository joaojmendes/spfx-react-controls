import * as React from 'react';

import { EmployeesView } from '../EmployeesView/EmployeesView';

import { ICompanyDirectoryProps } from './ICompanyDirectoryProps';

import { useAtom } from 'jotai';
import { useCompanyDirectoryStyles } from './useCompanyDirectoryStyles';

import { appGlobalStateAtom } from '../../atoms/appGlobalState';
import { Stack } from '../../../Stack';

export const CompanyDirectoryControl: React.FunctionComponent<
  ICompanyDirectoryProps
> = (props: React.PropsWithChildren<ICompanyDirectoryProps>) => {
  const [, setAppGlobalState] = useAtom(appGlobalStateAtom);
  const styles = useCompanyDirectoryStyles();

  // Seed the host state only when a prop value actually changes. Depending
  // on the props object itself re-seeds on every render and, because hosts
  // subscribe to this atom, causes an infinite render loop that starves all
  // interaction. The updater form preserves internal state (selectedUser,
  // search caches) written by the child views.
  const { context, title, theme, containerHeight } = props;
  React.useEffect(() => {
    setAppGlobalState((prevState) => ({
      ...prevState,
      title,
      context,
      theme,
      containerHeight,
    }));
  }, [context, title, theme, containerHeight, setAppGlobalState]);

  if (!context) {
    return null;
  }

  return (
  
    <Stack>
      <div className={styles.container}>
        <Stack direction="horizontal" justifyContent="start">
          <EmployeesView />
        </Stack>
      </div>
    </Stack>     
  );
};
