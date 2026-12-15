/**
 * MainPlaces.styles.ts
 * Styled components for the MainPlaces component.
 * Shared 8-bit tokens come from './pixel.styles'.
 */

import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';

// Re-export shared tokens so the component has a single import source.
export {
  PixelButton,
  PixelTypography,
  StyledContainer,
  StyledHeaderCard,
  StyledHeaderContent,
  StyledSectionCard,
  StyledSectionHeader,
  StyledSectionContent,
} from './pixel.styles';

export const StyledToggleButton = styled(Button)(({ theme }) => ({
  borderRadius: 0,
  border: '2px solid #2C2C2C',
  backgroundColor: '#FFFFFF',
  color: '#2C2C2C',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.5rem',
  padding: theme.spacing(0.5, 1),
  minWidth: 'auto',
  '&:hover': {
    backgroundColor: '#F8F8F8',
    transform: 'translateY(-1px)',
    boxShadow: '2px 2px 0px #2C2C2C',
  },
  transition: 'all 0.2s ease-in-out',
}));
