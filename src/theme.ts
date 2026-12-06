import { Platform, type TextStyle } from 'react-native';

export const colors = {
  primary: '#2E7D32',
  primaryDark: '#1B5E20',
  background: '#F7F9F6',
  surface: '#FFFFFF',
  border: '#DCE4DD',
  text: '#182B20',
  muted: '#58675E',
  danger: '#C62828',
  warningBg: '#FFF4D6',
  warningText: '#806020',
  tint: '#EAF3E8',
};

// Text links in the navigation header (Sign Out, Members). On the web the header
// has no built-in edge padding, so give the links room from the window edge.
export const headerLink: TextStyle = {
  color: colors.primary,
  fontWeight: '700',
  ...(Platform.OS === 'web' ? { paddingHorizontal: 16, paddingVertical: 8 } : {}),
};
