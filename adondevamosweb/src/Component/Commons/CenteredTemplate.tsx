import React from 'react';
import { Box, Container } from '@mui/material';
import AdSense from '../../components/AdSense';
import { Trans, useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

const CenteredTemplate = ({ children }) => {
  const { t } = useTranslation();
  return (
  <>
    
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: 'url(/Background.JPEG)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      
      <Container maxWidth="sm" sx={{ 
        py : 6,
        pb : 2, 
        backgroundColor: 'white', 
        borderRadius: 3, 
        boxShadow: 3 }}>
        <a href="/">
          <img 
            src="/Logo.png" 
            width="120" 
            height="120" 
            alt={t('common.logo')}
            style={
              { 
                display: 'block', 
                marginLeft: 'auto', 
                marginRight: 'auto',
                colorScheme: 'light only'
              }
            } 
          />
        </a>
        {children}
      </Container>
      <Box
        sx={{
          mt: 1,
          mb: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'white',
          '& a, & a:visited, & a:hover, & a:active': {
            color: 'white'
          }
        }}
      >
        <Trans
          i18nKey="common.siteCredit"
          wrap="span"
          components={[<a key="credit" href="https://github.com/MoysAkuma" style={{ marginLeft: '0.25em' }}>@MoysAkuma</a>]}
        />
        <LanguageSwitcher />
      </Box>
    </Box>
  </>
  
  );
};

export default CenteredTemplate;