import React from 'react';
import {
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components';
import {
  TextControl,
  type TextControlImagePickerRenderProps,
} from '@spteck/spfx-react-controls';
import collaborationImage from '../../assets/text-control-collaboration.svg';

const CONTENT = `<h2>Choose images from the host application</h2>
<p>The host owns the picker while TextControl owns insertion, cropping, resizing, and serialization.</p>`;

const GENERATED_IMAGE = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
<rect width="960" height="540" fill="#0f6cbd"/><circle cx="480" cy="220" r="120" fill="#ffffff" opacity=".9"/>
<text x="480" y="410" fill="#ffffff" font-family="Segoe UI, sans-serif" font-size="52" text-anchor="middle">Custom File result</text>
</svg>`;

const CustomImagePicker: React.FC<TextControlImagePickerRenderProps> = ({
  trigger,
  onPick,
}) => (
  <Menu>
    <MenuTrigger disableButtonEnhancement>{trigger}</MenuTrigger>
    <MenuPopover>
      <MenuList>
        <MenuItem
          onClick={() => onPick({
            kind: 'url',
            src: collaborationImage,
            alt: 'People collaborating around a shared workspace',
            title: 'Hosted image URL',
          })}
        >
          Choose hosted image
        </MenuItem>
        <MenuItem
          onClick={() => onPick({
            kind: 'file',
            file: new File([GENERATED_IMAGE], 'custom-picker-image.svg', { type: 'image/svg+xml' }),
            alt: 'Generated custom picker example',
            title: 'Custom image File',
          })}
        >
          Choose generated File
        </MenuItem>
      </MenuList>
    </MenuPopover>
  </Menu>
);

export const TextControlCustomImagePickerSample = (): React.ReactElement => (
  <TextControl
    defaultValue={CONTENT}
    image={{
      enabled: true,
      accept: 'image/png,image/jpeg,image/svg+xml',
      crop: { enabled: true, aspect: 16 / 9, cropShape: 'rect', outputType: 'image/png' },
    }}
    renderImagePicker={(pickerProps) => <CustomImagePicker {...pickerProps} />}
  />
);
