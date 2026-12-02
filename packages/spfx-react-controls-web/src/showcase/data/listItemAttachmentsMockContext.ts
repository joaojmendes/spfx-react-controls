/**
 * listItemAttachmentsMockContext.ts
 *
 * In-memory stand-in for the SPFx `BaseComponentContext` used by the
 * ListItemAttachments showcase.
 *
 * The web application runs outside SharePoint, so `context.spHttpClient` does
 * not exist. This module implements the small slice of the SharePoint REST
 * surface the control consumes — `AttachmentFiles` reads, `add(...)` uploads
 * and `RecycleObject` deletes — against an in-memory store, so the showcase
 * exercises the real control code paths instead of a mocked UI.
 */

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IListItemAttachmentFile } from '@spteck/spfx-react-controls';

const WEB_URL = 'https://contoso.sharepoint.com/sites/intranet';
const LIST_ID = 'b1f2c3d4-0000-0000-0000-000000000000';

const MOCK_LATENCY_MS = 350;

const delay = (ms = MOCK_LATENCY_MS): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const seed = (name: string, length: number, modified: string): IListItemAttachmentFile => ({
  FileName: name,
  ServerRelativeUrl: `/sites/intranet/Lists/Projects/Attachments/12/${name}`,
  Length: length,
  TimeLastModified: modified,
});

/** Attachments pre-loaded into the demo item. */
const createSeedFiles = (): IListItemAttachmentFile[] => [
  seed('Project brief.docx', 184_320, '2024-04-18T09:12:00Z'),
  seed('Budget 2024.xlsx', 96_512, '2024-05-02T14:35:00Z'),
  seed('Kick-off deck.pptx', 1_248_576, '2024-05-06T08:05:00Z'),
  seed('Site photo.jpg', 2_734_080, '2024-05-09T16:48:00Z'),
  seed('Requirements.pdf', 512_000, '2024-05-11T11:20:00Z'),
];

interface IMockResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}

const ok = (payload: unknown): IMockResponse => ({
  ok: true,
  status: 200,
  statusText: 'OK',
  json: async () => payload,
});

const fail = (status: number, statusText: string): IMockResponse => ({
  ok: false,
  status,
  statusText,
  json: async () => ({}),
});

const readFileName = (url: string): string => {
  const addMatch = /add\(FileName='([^']*)'\)/.exec(url);
  if (addMatch) {
    return addMatch[1].replace(/''/g, "'");
  }
  const byNameMatch = /getByFileName\('([^']*)'\)/.exec(url);
  return byNameMatch ? byNameMatch[1].replace(/''/g, "'") : '';
};

/**
 * Creates a mock SPFx context backed by an in-memory attachment store.
 *
 * @param files - Initial attachments of the demo item.
 */
export const createListItemAttachmentsMockContext = (
  files: IListItemAttachmentFile[] = createSeedFiles(),
): BaseComponentContext => {
  const store = [...files];

  const spHttpClient = {
    get: async (url: string): Promise<IMockResponse> => {
      await delay();
      if (url.includes('/AttachmentFiles')) {
        return ok({ value: store.map((file) => ({ ...file })) });
      }
      return ok({ ETag: `"${Date.now()}"` });
    },
    post: async (url: string, _configuration: unknown, options?: unknown): Promise<IMockResponse> => {
      await delay();
      const fileName = readFileName(url);

      if (url.includes('/RecycleObject')) {
        const index = store.findIndex((file) => file.FileName === fileName);
        if (index < 0) {
          return fail(404, 'Not Found');
        }
        store.splice(index, 1);
        return ok({});
      }

      if (url.includes('/add(')) {
        const body = (options as { body?: File } | undefined)?.body;
        store.push({
          FileName: fileName,
          ServerRelativeUrl: `/sites/intranet/Lists/Projects/Attachments/12/${fileName}`,
          Length: body?.size ?? 0,
          TimeLastModified: new Date().toISOString(),
        });
        return ok({});
      }

      return fail(400, 'Bad Request');
    },
  };

  return {
    spHttpClient,
    pageContext: { web: { absoluteUrl: WEB_URL } },
  } as unknown as BaseComponentContext;
};

/** List GUID used by the showcase samples. */
export const MOCK_LIST_ID = LIST_ID;

/** Web URL used by the showcase samples. */
export const MOCK_WEB_URL = WEB_URL;
