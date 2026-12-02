export const spFilePickerBasicCode = `
import { SPFilePicker } from '@spteck/spfx-react-controls';
import type { ISPFilePickerItem } from '@spteck/spfx-react-controls';

// Render below SPFxControlsProvider. The site URL and token provider are
// resolved directly from the native SPFx context.
export const Demo: React.FC = () => (
  <SPFilePicker
    selectionMode="multiple"
    fileTypes={['docx', 'pdf']}
    onPicked={(items: ISPFilePickerItem[]) => console.info(items)}
  />
);
`.trim();

export const spFilePickerHookCode = `
import { useSPFilePicker } from '@spteck/spfx-react-controls';

// The reusable engine hook — drop a SharePoint file picker into ANY control.
export const CustomPicker: React.FC = () => {
  const { open, isOpen, isLoading, iframeRef } = useSPFilePicker({
    baseUrl: 'https://contoso.sharepoint.com/sites/dev',
    selectionMode: 'single',
    onPicked: (items) => console.info(items),
  });

  return (
    <>
      <button onClick={open}>Pick a file</button>
      {isOpen && (
        <div style={{ position: 'relative', height: 680 }}>
          {isLoading && <span>Loading…</span>}
          <iframe ref={iframeRef} style={{ width: '100%', height: '100%', border: 0 }} />
        </div>
      )}
    </>
  );
};
`.trim();


