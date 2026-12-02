import TipTapLink from '@tiptap/extension-link';
import { TableKit } from '@tiptap/extension-table/kit';

export { TableKit };

/**
 * Custom Link extension that adds Mod-k keyboard shortcut
 * to trigger the link editor popover.
 */
export const Link = TipTapLink.extend({
  addKeyboardShortcuts() {
    return {
      'Mod-k': () => {
        window.dispatchEvent(new Event('edit-link'));
        return true;
      },
    };
  },
});

/**
 * Extends the TaskItem extension with additional keyboard shortcuts
 * (`Mod-]` to indent / `Mod-[` to outdent) as alternatives to the
 * built-in Tab / Shift-Tab shortcuts.
 *
 * Usage:
 * ```ts
 * import TaskItem from '@tiptap/extension-task-item';
 * import { getTaskListExtension } from '@spteck/spfx-react-controls';
 *
 * extensions: [
 *   TaskList,
 *   getTaskListExtension(TaskItem).configure({ nested: true }),
 * ]
 * ```
 */
export function getTaskListExtension(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TaskItem: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  return TaskItem.extend({
    addKeyboardShortcuts() {
      return {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ...(this as any).parent?.(),
        'Mod-]': () =>
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (this.editor.commands as any).sinkListItem?.('taskItem') ?? false,
        'Mod-[': () =>
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (this.editor.commands as any).liftListItem?.('taskItem') ?? false,
      };
    },
  });
}
