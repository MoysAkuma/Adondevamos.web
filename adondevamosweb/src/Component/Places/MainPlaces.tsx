import React from "react";
import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { ButtonGroup, 
    Collapse, Box, useMediaQuery,
  useTheme } from "@mui/material";
import { LocationCity, Search, Person,
    ExpandLess, ExpandMore
 } from '@mui/icons-material';
import PlaceCard from "./PlaceCard";
import NewPlaces from "./NewPlaces";
import Ranking from "../Ranking/Ranking";
import CenteredTemplate from "../Commons/CenteredTemplate";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from 'react-i18next';
import {
    PixelButton,
    PixelTypography,
    StyledContainer,
    StyledHeaderCard,
    StyledHeaderContent,
    StyledSectionCard,
    StyledSectionHeader,
    StyledSectionContent,
    StyledToggleButton,
} from '../../Css/MainPlaces.styles';

export default function MainPlaces() {
    const { t } = useTranslation();
    const [UserSection, setUserSection] = useState(null);
    const { isLogged, loading, hasRole, role } = useAuth();
    const [showNewPlaces, setShowNewPlaces] = useState(true);
    const [showRanking, setShowRanking] = useState(true);
    const theme = useTheme();
    const isSmUp = useMediaQuery(theme.breakpoints.up('sm'));
    
    const generateUserSection = () => {
        if (hasRole('user')) {
            return (
                <StyledSectionCard>
                    <StyledSectionHeader>
                        <PixelTypography 
                            variant="h6" 
                            sx={{ 
                                fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                color: '#FFFFFF'
                            }}
                        >
                            {t('places.createNew')}
                        </PixelTypography>
                    </StyledSectionHeader>
                    <StyledSectionContent>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <PixelButton 
                                endIcon={<LocationCity sx={{ fontSize: '1rem' }} />}
                                href="/Create/Place"
                            >
                                {t('places.new')}
                            </PixelButton>   
                        </Box>
                    </StyledSectionContent>
                </StyledSectionCard>
            );
        }
        return null;
    };

    useEffect(() => {
        if (!loading) {
           
        }
    }, [loading, isLogged]);

    return (
        <CenteredTemplate>
            <StyledContainer>
                {/* Header Section */}
                <StyledHeaderCard>
                    <StyledHeaderContent>
                        <PixelTypography 
                            variant={isSmUp ? "h3" : "h4"} 
                            sx={{
                                fontSize: isSmUp ? '1.5rem' : '1.2rem',
                                color: '#FFFFFF',
                                mb: 2,
                                lineHeight: 1.4
                            }}
                        >
                            {t('navigation.places')}
                        </PixelTypography>
                    </StyledHeaderContent>
                </StyledHeaderCard>

                {/* What is a Place Section */}
                <StyledSectionCard>
                    <StyledSectionHeader>
                        <PixelTypography 
                            variant="h5" 
                            sx={{ 
                                fontSize: { xs: '0.8rem', sm: '1rem' },
                                color: '#FFFFFF'
                            }}
                        >
                            {t('places.whatIs')}
                        </PixelTypography>
                    </StyledSectionHeader>
                    <StyledSectionContent>
                        <PixelTypography 
                            variant="body2" 
                            sx={{ 
                                fontSize: { xs: '0.5rem', sm: '0.6rem' },
                                color: '#2C2C2C',
                                lineHeight: 1.6
                            }}
                        >
                            {t('places.description')}
                        </PixelTypography>
                    </StyledSectionContent>
                </StyledSectionCard>

                {/* Discover Places Section */}
                <StyledSectionCard>
                    <StyledSectionHeader>
                        <PixelTypography 
                            variant="h5" 
                            sx={{ 
                                fontSize: { xs: '0.8rem', sm: '1rem' },
                                color: '#FFFFFF'
                            }}
                        >
                            {t('places.discover')}
                        </PixelTypography>
                    </StyledSectionHeader>
                    <StyledSectionContent>
                        <PixelTypography 
                            variant="body2" 
                            sx={{ 
                                fontSize: { xs: '0.5rem', sm: '0.6rem' },
                                color: '#2C2C2C',
                                mb: 2,
                                lineHeight: 1.6
                            }}
                        >
                            {t('places.discoverDescription')}
                        </PixelTypography>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <PixelButton 
                                endIcon={<Search sx={{ fontSize: '1rem' }} />}
                                href="/Search/Places"
                            >
                                {t('places.search')}
                            </PixelButton>
                        </Box>
                    </StyledSectionContent>
                </StyledSectionCard>

                {/* User Section */}
                {hasRole('user') && generateUserSection()}

                {/* New Places Section */}
                <StyledSectionCard>
                    <StyledSectionHeader>
                        <PixelTypography 
                            variant="h5" 
                            sx={{ 
                                fontSize: { xs: '0.8rem', sm: '1rem' },
                                color: '#FFFFFF'
                            }}
                        >
                            {t('places.newPlaces')}
                        </PixelTypography>
                        <StyledToggleButton 
                            onClick={() => setShowNewPlaces(!showNewPlaces)}
                            endIcon={showNewPlaces ? <ExpandLess sx={{ fontSize: '0.8rem' }} /> : <ExpandMore sx={{ fontSize: '0.8rem' }} />}
                        >
                            {showNewPlaces ? t('trips.hide') : t('trips.show')}
                        </StyledToggleButton>
                    </StyledSectionHeader>
                    <Collapse in={showNewPlaces}>
                        <StyledSectionContent>
                            <NewPlaces />
                        </StyledSectionContent>
                    </Collapse>
                </StyledSectionCard>

                {/* Most Voted Places Section */}
                <StyledSectionCard>
                    <StyledSectionHeader>
                        <PixelTypography 
                            variant="h5" 
                            sx={{ 
                                fontSize: { xs: '0.8rem', sm: '1rem' },
                                color: '#FFFFFF'
                            }}
                        >
                            {t('places.mostVoted')}
                        </PixelTypography>
                        <StyledToggleButton 
                            onClick={() => setShowRanking(!showRanking)}
                            endIcon={showRanking ? <ExpandLess sx={{ fontSize: '0.8rem' }} /> : <ExpandMore sx={{ fontSize: '0.8rem' }} />}
                        >
                            {showRanking ? t('trips.hide') : t('trips.show')}
                        </StyledToggleButton>
                    </StyledSectionHeader>
                    <Collapse in={showRanking}>
                        <StyledSectionContent>
                            <Ranking defaultEntityType="places" showSelector={false} />
                        </StyledSectionContent>
                    </Collapse>
                </StyledSectionCard>
            </StyledContainer>
        </CenteredTemplate>
    );
}