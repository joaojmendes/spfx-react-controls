export interface ISearchControlProps {
  placeholder?: string; // Optional: Placeholder text for the search box
  onSearch?: (searchQuery: string) => void; // Optional: Callback when search is submitted (Enter key)
  onChange?: (value: string) => void; // Optional: Callback on every input change
  onClear?: () => void; // Optional: Callback when search is cleared
  disabled?: boolean; // Optional: Disables the search box
  className?: string; // Optional: Additional CSS class name
  width?: string | number; // Optional: Width of the search box
  value?: string; // Optional: Controlled value
  shape?: 'circular' | 'normal'; // Optional: Shape of the search box (defaults to 'circular')
  contentBefore?: JSX.Element; // Optional: Icon or element rendered before the input (prefix)
  size?: 'small' | 'medium' | 'large'; // Optional: Size of the search box
}
