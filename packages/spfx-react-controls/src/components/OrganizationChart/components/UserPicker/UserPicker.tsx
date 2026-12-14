import * as React from "react";

import { IUsersPageResultSimplified, useGraphAPIs } from "../../hooks/useGraphAPIs";
import {
  mergeClasses,
  Tag,
  TagPicker,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
  TagPickerProps,
  Text
} from "@fluentui/react-components";
import { useCallback, useEffect, useRef, useState } from "react";

 
import type { BaseComponentContext } from "@microsoft/sp-component-base";

import { IUserProfile } from "../../models/IUserData";
import { UserCard } from "../../../UserCard";
import { useUserPickerStyles } from "./useUserPickerStyles";
import { useOrganizationChartStrings } from "../../../../hooks/useLocalizationStrings";

export interface IUserPickerProps {
  context: BaseComponentContext;
  selectedUsers?: IUserProfile[];
  onSelectionChange?: (selectedUsers: IUserProfile[]) => void;
  placeholder?: string;
  disabled?: boolean;
  maxSelectedOptions?: number;
  width?: string | number;
  className?: string;
}

export const UserPicker: React.FunctionComponent<IUserPickerProps> = ({
  context,
  selectedUsers = [],
  onSelectionChange,
  placeholder   ,
  disabled = false,
  maxSelectedOptions,
  width,
  className
}) => {
  const strings = useOrganizationChartStrings();
  const styles = useUserPickerStyles();
  const { searchUsers, getUsers } = useGraphAPIs({ context });
  const [availableUsers, setAvailableUsers] = useState<IUserProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedUserIds = selectedUsers.map(user => user.id);

  useEffect(() => {
    const loadInitialUsers = async (): Promise<void> => {
      setIsSearching(true);
      try {
        const result = await getUsers(undefined, 20);
        setAvailableUsers(result.users);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      } catch (error) {
        console.error('Error loading initial users:', error);
        setAvailableUsers([]);
        setHasMore(false);
        setNextPageToken(undefined);
      } finally {
        setIsSearching(false);
      }
    };
    loadInitialUsers().catch(console.error);
  }, [getUsers]);

  const handleInputChange = useCallback(async (value: string) => {
    setSearchValue(value);
    
    if (!value.trim()) {
      try {
        const result = await getUsers(undefined, 20);
        setAvailableUsers(result.users);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      } catch (error) {
        console.error('Error loading users:', error);
      }
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchUsers(value.trim(), 20);
      setAvailableUsers(results);
      setHasMore(false);
      setNextPageToken(undefined);
    } catch (error) {
      console.error('Error searching users:', error);
      setAvailableUsers([]);
      setHasMore(false);
      setNextPageToken(undefined);
    } finally {
      setIsSearching(false);
    }
  }, [searchUsers, getUsers]);

  const loadMoreUsers = useCallback(async () => {
    if (!hasMore || isLoadingMore || !nextPageToken || searchValue.trim()) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const result = await getUsers(nextPageToken, 20);
      setAvailableUsers(prev => [...prev, ...result.users]);
      setHasMore(result.hasMore);
      setNextPageToken(result.nextPageToken);
    } catch (error) {
      console.error('Error loading more users:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [getUsers, hasMore, isLoadingMore, nextPageToken, searchValue]);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore || isLoadingMore || searchValue.trim()) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const threshold = 100;
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - threshold;

    if (isNearBottom) {
      loadMoreUsers().catch(console.error);
    }
  }, [hasMore, isLoadingMore, searchValue, loadMoreUsers]);

  const onOptionSelect: TagPickerProps["onOptionSelect"] = useCallback((_e:any, data:any) => {
    if (data.value === "no-options" || data.value === "loading" || data.value === "loading-more") {
      return;
    }

    const newSelectedUserIds = data.selectedOptions;
    const newSelectedUsers = selectedUsers.filter(user => 
      newSelectedUserIds.includes(user.id)
    );

    if (newSelectedUserIds.length > selectedUserIds.length) {
      const newUserId = newSelectedUserIds.find((id: string) => !selectedUserIds.includes(id));
      if (newUserId) {
        const selectedUser = availableUsers.find(user => user.id === newUserId);
        if (selectedUser) {
          if (maxSelectedOptions && selectedUsers.length >= maxSelectedOptions) {
            return;
          }
          newSelectedUsers.push(selectedUser);
        }
      }
      
      setSearchValue("");
      getUsers(undefined, 20).then((result: IUsersPageResultSimplified) => {
        setAvailableUsers(result.users);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      }).catch(console.error);
    }

    onSelectionChange?.(newSelectedUsers);
  }, [availableUsers, selectedUsers, selectedUserIds, onSelectionChange, maxSelectedOptions, getUsers]);

  const tagPickerOptions = availableUsers.filter(
    user => !selectedUserIds.includes(user.id)
  );

  return (
    <div 
      className={mergeClasses(styles.container, className)}
      {...(width && { style: { width } })}
    >
      <div className={styles.tagPickerStyles}>
        <TagPicker
          onOptionSelect={onOptionSelect}
          selectedOptions={selectedUserIds}
        >
        <TagPickerControl>
          <TagPickerGroup aria-label={strings.selectedUsers}>
            {selectedUsers.map((user) => (
              <Tag
                key={user.id}
                shape="circular"
                media={
                  <UserCard
                    userId={user.userPrincipalName}
                    avatarSize={20}
                    context={context}
                    avatarOnly={true}
                  />
                }
                value={user.id}
                dismissible
                disabled={disabled}
              >
                {user.displayName}
              </Tag>
            ))}
          </TagPickerGroup>
          <TagPickerInput 
            aria-label={strings.selectUsers}
            placeholder={placeholder ?? strings.searchPeoplePlaceholder}
            value={searchValue}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={disabled}
          />
        </TagPickerControl>
        
        <TagPickerList 
          ref={listRef}
          onScroll={handleScroll}
          className={styles.pickerList}
        >
          {isSearching ? (
            <TagPickerOption value="loading">
              Searching...
            </TagPickerOption>
          ) : tagPickerOptions.length > 0 ? (
            <>
              {tagPickerOptions.map((user) => (
                <TagPickerOption
                  key={user.id}
                  value={user.id}
                  text={user.displayName}
                  media={
                    <UserCard
                      userId={user.userPrincipalName}
                      avatarSize={36}
                      context={context}
                      avatarOnly={true}
                    />
                  }
                >
                  <div className={styles.optionContent}>
                    <Text weight="semibold">{user.displayName}</Text>
                    {user.jobTitle && (
                      <Text size={200} className={styles.optionSecondary}>
                        {user.jobTitle}
                      </Text>
                    )}
                    
                  </div>
                </TagPickerOption>
              ))}
              {isLoadingMore && !searchValue.trim() && (
                <TagPickerOption value="loading-more">
                  Loading more...
                </TagPickerOption>
              )}
            </>
          ) : (
            <TagPickerOption value="no-options">
              {searchValue ? "No users found" : "Start typing to search..."}
            </TagPickerOption>
          )}
        </TagPickerList>
        </TagPicker>
      </div>
    </div>
  );
};
