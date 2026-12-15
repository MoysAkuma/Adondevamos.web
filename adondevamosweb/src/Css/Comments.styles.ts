import { Alert, Box, Button, Card, CardContent, CircularProgress, TextField, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const CommentsCard = styled(Card)(({ theme }) => ({
  borderRadius: 0,
  border: '4px solid #2C2C2C',
  boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
  margin: theme.spacing(3, 0),
  backgroundColor: '#E0AC69',
}));

export const CommentsHeader = styled(Box)(({ theme }) => ({
  backgroundColor: '#52B788',
  borderBottom: '4px solid #2C2C2C',
  padding: theme.spacing(2),
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}));

export const CommentsContent = styled(CardContent)(({ theme }) => ({
  backgroundColor: '#E0AC69',
  padding: theme.spacing(2),
  '&:last-child': {
    paddingBottom: theme.spacing(2),
  },
}));

export const CommentsTitle = styled(Typography)(({ theme }) => ({
  margin: 0,
  color: '#FFFFFF',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.8rem',
  [theme.breakpoints.up('sm')]: {
    fontSize: '1rem',
  },
}));

export const PixelButton = styled(Button)(({ theme }) => ({
  borderRadius: 0,
  border: '2px solid #2C2C2C',
  backgroundColor: '#FFFFFF',
  color: '#2C2C2C',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.55rem',
  lineHeight: 1.6,
  padding: theme.spacing(1.25, 1.75),
  boxShadow: '3px 3px 0px #2C2C2C',
  '&:hover': {
    backgroundColor: '#F8F8F8',
    transform: 'translateY(-2px)',
    boxShadow: '5px 5px 0px #2C2C2C',
  },
  '&:active': {
    transform: 'translate(2px, 2px)',
    boxShadow: '1px 1px 0px #2C2C2C',
  },
  '&.Mui-disabled': {
    borderColor: '#6B7280',
    boxShadow: 'none',
  },
}));

export const CommentTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    backgroundColor: '#FFFFFF',
    fontFamily: "'Press Start 2P', cursive",
    fontSize: '0.65rem',
    '& fieldset': {
      border: '2px solid #2C2C2C',
    },
    '&:hover fieldset': {
      border: '2px solid #2C2C2C',
    },
    '&.Mui-focused fieldset': {
      border: '3px solid #0F3460',
    },
  },
  '& .MuiInputLabel-root': {
    color: '#475467',
    fontFamily: "'Press Start 2P', cursive",
    fontSize: '0.55rem',
  },
}));

export const CommentForm = styled(Box)(({ theme }) => ({
  border: '3px solid #2C2C2C',
  backgroundColor: '#F7F1E3',
  padding: theme.spacing(2),
  boxShadow: '5px 5px 0px rgba(44,44,44,0.25)',
}));

export const ReplyingText = styled(Typography)(() => ({
  color: '#0F3460',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.55rem',
  lineHeight: 1.7,
}));

export const CommentItem = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isReply',
})<{ isReply?: boolean }>(({ theme, isReply }) => ({
  border: '3px solid #2C2C2C',
  borderLeft: isReply ? '6px solid #3D5A80' : '3px solid #2C2C2C',
  backgroundColor: isReply ? '#E8F4FD' : '#FFFFFF',
  boxShadow: '4px 4px 0px rgba(44,44,44,0.22)',
  padding: theme.spacing(2),
  marginLeft: isReply ? theme.spacing(3) : 0,
  [theme.breakpoints.down('sm')]: {
    marginLeft: isReply ? theme.spacing(2) : 0,
  },
}));

export const CommentTitle = styled(Typography)(() => ({
  color: '#1F2933',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.72rem',
  lineHeight: 1.6,
  marginBottom: '4px',
  overflowWrap: 'anywhere',
}));

export const CommentAuthor = styled(Typography)(() => ({
  color: '#3D5A80',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.48rem',
  lineHeight: 1.6,
}));

export const CommentBody = styled(Typography)(() => ({
  color: '#2C2C2C',
  fontSize: '0.9rem',
  lineHeight: 1.65,
  margin: '10px 0',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
}));

export const CommentAlert = styled(Alert)(() => ({
  borderRadius: 0,
  border: '2px solid #2C2C2C',
  fontFamily: "'Press Start 2P', cursive",
  fontSize: '0.55rem',
  lineHeight: 1.6,
}));

export const CommentLoading = styled(CircularProgress)(() => ({
  color: '#0F3460',
}));
