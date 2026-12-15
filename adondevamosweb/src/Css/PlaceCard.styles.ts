/**
 * PlaceCard.styles.ts
 * 8-bit styled components for the PlaceCard component.
 */

import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardMedia,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: '100%',
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  transition: 'transform 0.1s ease-in-out, box-shadow 0.1s ease-in-out',
  '&:hover': {
    transform: 'translate(-2px, -2px)',
    boxShadow: '10px 10px 0px rgba(0,0,0,0.4)',
  },

  [theme.breakpoints.up('sm')]: {
    maxWidth: 400,
  },
}));

export const StyledCardHeader = styled(CardHeader)(({ theme }) => ({
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(2.5),
  },
  backgroundColor: '#3D5A80',
  borderBottom: '4px solid #2C2C2C',
  '& .MuiCardHeader-action': {
    marginTop: 0,
    marginRight: 0,
  },
  '& .MuiIconButton-root': {
    color: '#FFFFFF',
    backgroundColor: '#E63946',
    borderRadius: 0,
    border: '2px solid #2C2C2C',
    padding: '6px',
    '&:hover': {
      backgroundColor: '#F77F00',
      transform: 'scale(1.1)',
    },
  },
}));

export const StyledCardMedia = styled(CardMedia)({
  height: 200,
  cursor: 'pointer',
  objectFit: 'cover',
  transition: 'opacity 0.3s ease',
  '&:hover': {
    opacity: 0.9,
  },
}) as typeof CardMedia;

export const StyledCardContent = styled(CardContent)(({ theme }) => ({
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(2.5),
  },
  backgroundColor: '#E0AC69',
  borderBottom: '4px solid #2C2C2C',
}));

export const StyledCardActions = styled(CardActions)(({ theme }) => ({
  padding: theme.spacing(1, 2),
  backgroundColor: '#52B788',
  borderTop: '4px solid #2C2C2C',
  '& .MuiIconButton-root': {
    color: '#2C2C2C',
    backgroundColor: '#FFFFFF',
    borderRadius: 0,
    border: '2px solid #2C2C2C',
    padding: '8px',
    margin: '0 4px',
    '&:hover': {
      backgroundColor: '#F8F8F8',
      transform: 'translateY(-2px)',
      boxShadow: '3px 3px 0px #2C2C2C',
    },
  },
}));

export const ExpandButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'expand',
})<{ expand: boolean }>(({ theme, expand }) => ({
  transform: expand ? 'rotate(180deg)' : 'rotate(0deg)',
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
}));
