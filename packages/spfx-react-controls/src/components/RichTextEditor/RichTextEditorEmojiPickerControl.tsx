import * as React from "react";
import { useRichTextEditorContext } from "./RichTextEditorContext";
import { RichTextEditorControlBase } from "./RichTextEditorControl";
import { IconEmoji } from "./Icons";
import type { IRichTextEditorControlBaseProps } from "./IRichTextEditorProps";
import { EmojiPicker } from "../EmojiPicker";

export const RichTextEditorEmojiPickerControl: React.FC<
  Omit<IRichTextEditorControlBaseProps, "icon">
> = React.memo(function RichTextEditorEmojiPickerControl(props) {
  const { editor, labels } = useRichTextEditorContext();

  const handleEmojiSelect = React.useCallback(
    (emoji: string) => {
      editor?.commands.insertContent(emoji);
    },
    [editor],
  );

  const trigger = (
    <RichTextEditorControlBase
      {...props}
      icon={IconEmoji}
      aria-label={props["aria-label"] ?? labels.emojiPickerControlLabel}
      title={props.title ?? labels.emojiPickerControlLabel}
    />
  );

  return <EmojiPicker trigger={trigger} onEmojiSelect={handleEmojiSelect} />;
});

RichTextEditorEmojiPickerControl.displayName = "RichTextEditorEmojiPickerControl";
