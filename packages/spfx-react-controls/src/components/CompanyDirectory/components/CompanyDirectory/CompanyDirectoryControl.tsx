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
  const {  context,   } = props;
  const [, setAppGlobalState] = useAtom(appGlobalStateAtom);
  const styles = useCompanyDirectoryStyles();
 

  React.useEffect(() => {
    setAppGlobalState(props);
  }, [props]);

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
