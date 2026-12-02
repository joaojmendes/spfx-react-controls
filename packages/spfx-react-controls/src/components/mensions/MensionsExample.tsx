import { Input, Textarea, webLightTheme } from "@fluentui/react-components";
import React, { useRef, useState } from "react";

import { BaseComponentContext } from "@microsoft/sp-component-base";
import { GraphUser } from "./IMensionsProps";
import { Mensions } from "./Mensions";
import { Stack as Stack } from "../stack";
import { useMensionsExampleStrings } from "../../hooks/useLocalizationStrings";

interface MensionsExampleProps {
  context?: BaseComponentContext;
}

/**
 * Replaces the mention currently being typed with the selected display name.
 *
 * Uses plain string slicing instead of a dynamically built `RegExp`, so trigger
 * characters are never interpreted as pattern syntax.
 */
function replaceActiveMention(
  value: string,
  mentionChar: string,
  displayName: string,
): string {
  const start = value.lastIndexOf(mentionChar);
  if (start === -1) return value;

  const replacement = `${mentionChar}${displayName} `;
  const tail = value.slice(start + mentionChar.length);
  return /\s/.test(tail)
    ? `${value}${replacement}`
    : `${value.slice(0, start)}${replacement}`;
}

/**
 * Example component demonstrating how to use the Mensions component
 * with different input types (Input, Textarea, etc.)
 */
export const MensionsExample: React.FC<MensionsExampleProps> = ({
  context,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [textareaValue, setTextareaValue] = useState("");
  const strings = useMensionsExampleStrings();

  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle user selection for input field
  const handleInputUserSelect = (
    user: GraphUser,
    mentionChar: string,
  ): void => {
    setInputValue(
      replaceActiveMention(inputValue, mentionChar, user.displayName),
    );

    // Keep focus on the input
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  // Handle user selection for textarea
  const handleTextareaUserSelect = (
    user: GraphUser,
    mentionChar: string,
  ): void => {
    setTextareaValue(
      replaceActiveMention(textareaValue, mentionChar, user.displayName),
    );

    // Keep focus on the textarea
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  return (
    <Stack rowGap="20px">
      <div>
        <h3>{strings.inputWithMentions}</h3>
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={(_, data) => setInputValue(data.value)}
          placeholder={strings.inputPlaceholder}
        />

        <Mensions
          context={context}
          inputValue={inputValue}
          parentRef={inputRef}
          mentionChars={["@"]}
          onUserSelect={handleInputUserSelect}
          theme={webLightTheme}
          suggestionsHeader={strings.mentionUser}
          maxSuggestions={8}
        />
      </div>

      <div>
        <h3>{strings.textareaWithMentions}</h3>
        <Textarea
          ref={textareaRef}
          value={textareaValue}
          onChange={(_, data) => setTextareaValue(data.value)}
          placeholder={strings.textareaPlaceholder}
          rows={4}
        />

        <Mensions
          context={context}
          inputValue={textareaValue}
          parentRef={textareaRef}
          mentionChars={["@", "#"]}
          onUserSelect={handleTextareaUserSelect}
          theme={webLightTheme}
          suggestionsHeader={strings.selectUserOrTag}
          maxSuggestions={10}
          userFilter={(user: GraphUser, query: string) => {
            // Custom filter: show users whose display name or email contains the query
            return (
              user.displayName.toLowerCase().includes(query.toLowerCase()) ||
              (user.mail?.toLowerCase().includes(query.toLowerCase()) ?? false)
            );
          }}
        />
      </div>
    </Stack>
  );
};

export default MensionsExample;
