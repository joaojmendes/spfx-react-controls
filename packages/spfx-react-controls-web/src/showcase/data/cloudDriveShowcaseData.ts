import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

export const SAMPLE_DRIVE: ICloudDriveInfo = {
  id: 'b!abc123xyz456',
  name: 'My OneDrive',
  driveType: 'personal',
  provider: 'onedrive',
  owner: {
    user: {
      displayName: 'Alex Johnson',
      email: 'alex.johnson@contoso.com',
    },
  },
  quota: {
    deleted: 2_415_919_104,     // ~2.25 GB deleted
    remaining: 16_106_127_360,  // ~15 GB remaining
    state: 'normal',
    total: 107_374_182_400,     // 100 GB total
    used: 91_268_055_040,       // ~85 GB used
  },
  webUrl: 'https://contoso-my.sharepoint.com/personal/alex_johnson_contoso_com/Documents',
  createdDateTime: '2019-03-15T10:23:00Z',
  lastModifiedDateTime: '2026-05-27T14:47:00Z',
};

export const SAMPLE_DRIVE_ALMOST_FULL: ICloudDriveInfo = {
  id: 'b!def789ghi012',
  name: 'My OneDrive',
  driveType: 'personal',
  provider: 'onedrive',
  owner: {
    user: {
      displayName: 'Sam Rivera',
      email: 'sam.rivera@contoso.com',
    },
  },
  quota: {
    deleted: 536_870_912,       // ~512 MB deleted
    remaining: 3_221_225_472,   // ~3 GB remaining
    state: 'critical',
    total: 107_374_182_400,     // 100 GB total
    used: 104_152_956_928,      // ~97 GB used
  },
  webUrl: 'https://contoso-my.sharepoint.com/personal/sam_rivera_contoso_com/Documents',
  createdDateTime: '2018-01-10T08:00:00Z',
  lastModifiedDateTime: '2026-05-28T09:12:00Z',
};

export const SAMPLE_DRIVE_WARNING: ICloudDriveInfo = {
  id: 'b!jkl345mno678',
  name: 'My OneDrive',
  driveType: 'personal',
  provider: 'onedrive',
  owner: {
    user: {
      displayName: 'Jordan Kim',
      email: 'jordan.kim@contoso.com',
    },
  },
  quota: {
    deleted: 1_073_741_824,     // ~1 GB deleted
    remaining: 26_843_545_600,  // ~25 GB remaining
    state: 'normal',
    total: 107_374_182_400,     // 100 GB total
    used: 80_530_636_800,       // ~75 GB used
  },
  webUrl: 'https://contoso-my.sharepoint.com/personal/jordan_kim_contoso_com/Documents',
  createdDateTime: '2020-06-20T12:00:00Z',
  lastModifiedDateTime: '2026-05-25T16:30:00Z',
};

export const SAMPLE_DRIVE_GOOGLE: ICloudDriveInfo = {
  id: 'gd!stu901vwx234',
  name: 'My Drive',
  driveType: 'personal',
  provider: 'googledrive',
  owner: {
    user: {
      displayName: 'Taylor Green',
      email: 'taylor.green@gmail.com',
    },
  },
  quota: {
    deleted: 0,
    remaining: 8_589_934_592,   // ~8 GB remaining
    state: 'normal',
    total: 16_106_127_360,      // 15 GB total
    used: 7_516_192_768,        // ~7 GB used
  },
  webUrl: 'https://drive.google.com',
  createdDateTime: '2017-05-01T00:00:00Z',
  lastModifiedDateTime: '2026-05-20T10:00:00Z',
};

export const SAMPLE_DRIVE_NO_QUOTA: ICloudDriveInfo = {
  id: 'b!pqr901stu234',
  name: 'Marketing Documents',
  driveType: 'documentLibrary',
  provider: 'onedrive',
  owner: {
    user: {
      displayName: 'Chris Taylor',
      email: 'chris.taylor@contoso.com',
    },
  },
  webUrl: 'https://contoso.sharepoint.com/sites/marketing/Shared Documents',
  createdDateTime: '2021-09-01T00:00:00Z',
  lastModifiedDateTime: '2026-04-10T11:00:00Z',
};
