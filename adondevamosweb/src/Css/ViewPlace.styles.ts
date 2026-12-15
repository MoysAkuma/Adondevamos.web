/**
 * ViewPlace.styles.ts
 * Styled components for the ViewPlace component.
 * Shared 8-bit tokens come from './pixel.styles'.
 */

import { Card, CardMedia, IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';

// Re-export shared tokens so the component has a single import source.
export {
  PixelTypography,
  StyledContainer,
  StyledHeaderCard,
  StyledHeaderContent,
  StyledSectionCard,
  StyledSectionHeader,
  StyledSectionContent,
} from './pixel.styles';

export const StyledBanner = styled(CardMedia)(({ theme }) => ({
  height: 300,
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  marginBottom: theme.spacing(3),
  objectFit: 'cover',
  [theme.breakpoints.down('sm')]: {
    height: 200,
  },
}));

export const StyledActionsCard = styled(Card)(({ theme }) => ({
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  backgroundColor: '#52B788',
  padding: theme.spacing(2),
}));

export const StyledActionButton = styled(IconButton)(({ theme }) => ({
  color: '#2C2C2C',
  backgroundColor: '#FFFFFF',
  borderRadius: 0,
  border: '2px solid #2C2C2C',
  padding: theme.spacing(1.5),
  margin: theme.spacing(0, 1),
  '&:hover': {
    backgroundColor: '#F8F8F8',
    transform: 'translateY(-2px)',
    boxShadow: '3px 3px 0px #2C2C2C',
  },
}));

export const StyledMapCard = styled(Card)(() => ({
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  overflow: 'hidden',
}));

export const StyledFacilityCard = styled(Card)(({ theme }) => ({
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  backgroundColor: '#E0AC69',
  padding: theme.spacing(2),
  textAlign: 'center',
}));
