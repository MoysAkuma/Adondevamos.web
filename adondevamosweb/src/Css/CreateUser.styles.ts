import { Alert, Box, Button, TextField } from '@mui/material';
import { styled } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/material/styles';
import {
  StyledContainer as SharedContainer,
  StyledHeaderContent as SharedHeaderContent,
} from './pixel.styles';

export {
  PixelTypography,
  StyledHeaderCard,
  StyledContentCard as StyledFormCard,
  StyledContentArea as StyledFormContent,
} from './pixel.styles';

export const StyledContainer = styled(SharedContainer)({
  maxWidth: '600px',
});

export const StyledHeaderContent = styled(SharedHeaderContent)(({ theme }) => ({
  '&:last-child': {
    paddingBottom: theme.spacing(3),
  },
}));

export const PixelButton = styled(Button)(({ theme }) => ({
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.7rem',
  border: '4px solid #2C2C2C',
  borderRadius: 0,
  boxShadow: '6px 6px 0px rgba(0,0,0,0.3)',
  backgroundColor: '#52B788',
  color: '#FFFFFF',
  padding: theme.spacing(1.5, 3),
  '&:hover': {
    backgroundColor: '#45a076',
    boxShadow: '4px 4px 0px rgba(0,0,0,0.3)',
    transform: 'translate(2px, 2px)',
  },
  '&:disabled': {
    backgroundColor: '#CCCCCC',
    color: '#888888',
    border: '4px solid #999999',
  },
  transition: 'all 0.1s ease',
}));

export const StyledAlert = styled(Alert)({
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.6rem',
  border: '3px solid #2C2C2C',
  borderRadius: 0,
  boxShadow: '4px 4px 0px rgba(0,0,0,0.3)',
  lineHeight: 1.8,
});

export const UserStyledTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    backgroundColor: '#FFFFFF',
    fontFamily: "'Courier New', monospace",
    '& fieldset': {
      borderColor: '#2C2C2C',
      borderWidth: 3,
    },
    '&:hover fieldset': {
      borderColor: '#52B788',
      borderWidth: 3,
    },
    '&.Mui-focused fieldset': {
      borderColor: '#52B788',
      borderWidth: 4,
    },
    '&.Mui-error fieldset': {
      borderColor: '#d32f2f',
      borderWidth: 3,
    },
  },
  '& .MuiFormHelperText-root': {
    fontFamily: "'Courier New', monospace",
    fontSize: '0.7rem',
  },
}));

export const UserSectionDivider = styled(Box)(({ theme }) => ({
  borderBottom: '3px solid #2C2C2C',
  margin: `${theme.spacing(3)} 0`,
}));

export const userFormFieldsSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

export const formSectionTitleSx: SxProps<Theme> = {
  fontSize: { xs: '0.7rem', sm: '0.8rem' },
  color: '#2C2C2C',
  mb: 2,
  textAlign: 'center',
  lineHeight: 1.6,
};

export const loadingContainerSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '400px',
};

export const loadingSpinnerSx: SxProps<Theme> = { color: '#52B788' };

export const titleSx: SxProps<Theme> = {
  fontSize: { xs: '1.2rem', sm: '1.5rem' },
  color: '#FFFFFF',
  lineHeight: 1.6,
};

export const subtitleSx: SxProps<Theme> = {
  fontSize: { xs: '0.5rem', sm: '0.6rem' },
  color: '#E0E0E0',
  mt: 2,
  lineHeight: 1.8,
};

export const formSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
};

export const consentRowSx: SxProps<Theme> = { display: 'flex', alignItems: 'center' };
export const consentTextSx: SxProps<Theme> = { fontSize: '0.75rem', lineHeight: 1.8 };
export const policyNoticeSx: SxProps<Theme> = { mb: 2 };
export const policySectionSx: SxProps<Theme> = { mb: 2 };
export const notificationSx: SxProps<Theme> = { width: '100%' };
