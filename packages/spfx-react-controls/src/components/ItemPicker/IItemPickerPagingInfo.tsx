 

export interface IItemPickerPagingInfo {
    /** `true` when there are more pages to fetch */
    hasMore: boolean;
    /** `true` while the initial / search load is in progress */
    isLoading: boolean;
    /** `true` while an additional page is being fetched (infinite-scroll) */
    isLoadingMore: boolean;
}
