import { useState, useEffect } from "react";
import 
    {
        Typography,
        Box,
        IconButton,
        Badge,
        List,
        ListItem,
        ListItemButton,
        ListItemText,
        Alert,
        Tooltip,
        Stack,
        Dialog,
        DialogTitle,
        DialogContent,
        DialogActions,
        Button,
        Skeleton
    } from '@mui/material'; 
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import useTripById from '../../hooks/Trips/useTripById';
import useVoteApi from '../../hooks/Votes/useVoteApi';

import FavoriteIcon from '@mui/icons-material/Favorite';
import ShareIcon from '@mui/icons-material/Share';
import { Edit, FavoriteBorder, PersonAdd, 
    AddLocation, Close, Delete 
} from '@mui/icons-material'
import utils from "../../Resources/utils";
import ImageCarousel from "../Commons/ImageCarousel";
import Itinerary from "./Itinerary/Itinerary";
import ItineraryMap from "./ItineraryMap";
import SnackbarNotification from '../Commons/SnackbarNotification';
import Comments from '../Commons/Comments';
import SearchPlaces from './SearchPlaces';
import useTripDetailsApi from '../../hooks/Trips/useTripDetailsApi';
import ViewMemberList from '../View/ViewMemberList';
import {
    StyledContainer,
    StyledHeaderCard,
    StyledHeaderContent,
    StyledSectionCard,
    StyledSectionHeader,
    StyledSectionContent,
    StyledBanner,
    StyledActionsCard,
    StyledActionButton,
    PixelTypography,
    warningAlertSx,
    errorAlertSx,
    tripTitleSx,
    tripDescriptionSx,
    tripOwnerSx,
    tripDatesSx,
    sectionHeaderRowSx,
    sectionTitleSx,
    compactActionButtonSx,
    iconSmallSx,
    emptyMembersAlertSx,
    actionsRowSx,
    likedIconSx,
    dialogTitleRowSx,
    dialogTitleSx,
    pendingPlacesTitleSx,
    pendingPlacesListSx,
} from '../../Css/Trips/trips.styles';

function TripSectionSkeleton({ rows = 2, rowHeight = 40 }: { rows?: number; rowHeight?: number }) {
    return (
        <StyledSectionCard>
            <StyledSectionHeader>
                <Skeleton variant="text" width="35%" height={32} />
            </StyledSectionHeader>
            <StyledSectionContent>
                <Stack spacing={1}>
                    {Array.from({ length: rows }, (_, index) => (
                        <Skeleton key={index} variant="rounded" height={rowHeight} />
                    ))}
                </Stack>
            </StyledSectionContent>
        </StyledSectionCard>
    );
}

function ViewTripSkeleton() {
    return (
        <StyledContainer aria-busy="true">
            <StyledHeaderCard>
                <StyledHeaderContent>
                    <Skeleton variant="text" width="70%" height={56} sx={{ mx: 'auto', mb: 1 }} />
                    <Skeleton variant="text" width="90%" height={24} sx={{ mx: 'auto' }} />
                    <Skeleton variant="text" width="65%" height={24} sx={{ mx: 'auto', mb: 2 }} />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" alignItems="center">
                        <Skeleton variant="text" width={140} height={24} />
                        <Skeleton variant="text" width={180} height={24} />
                    </Stack>
                </StyledHeaderContent>
            </StyledHeaderCard>

            <Box
                sx={{
                    height: { xs: 200, sm: 300 },
                    border: '4px solid #2C2C2C',
                    boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
                    mb: 3,
                }}
            >
                <Skeleton variant="rectangular" width="100%" height="100%" />
            </Box>

            <TripSectionSkeleton rows={2} rowHeight={48} />
            <TripSectionSkeleton rows={3} rowHeight={80} />
            <TripSectionSkeleton rows={1} rowHeight={260} />
            <TripSectionSkeleton rows={2} rowHeight={56} />
            <TripSectionSkeleton rows={3} rowHeight={40} />
            <TripSectionSkeleton rows={1} rowHeight={220} />
            <TripSectionSkeleton rows={3} rowHeight={40} />

            <StyledActionsCard>
                <Box sx={actionsRowSx}>
                    {[0, 1, 2].map((item) => (
                        <Skeleton key={item} variant="rounded" width={48} height={48} />
                    ))}
                </Box>
            </StyledActionsCard>
        </StyledContainer>
    );
}

function ViewTrip(){
    type CountryVisitStat = {
        id: number;
        name: string;
        placeIds: Set<number>;
    };

    //Get id
    const { id } = useParams();
    const navigate = useNavigate();
    const { isLogged, user } = useAuth();
    const { t } = useTranslation();
    const { voteTrip, getTripVotesSummary, voteItineraryPlace } = useVoteApi();
    const { saveItinerary } = useTripDetailsApi();
    const [liked, setLiked] = useState(false);
    const [isVotingPlace, setIsVotingPlace] = useState(false); // Prevent multiple votes
    const [addPlaceModalOpen, setAddPlaceModalOpen] = useState(false);
    const [pendingPlaces, setPendingPlaces] = useState([]);
    const [isSavingPlaces, setIsSavingPlaces] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });
    const [placeHolderImageMX] = useState("/PlaceHolder_MX.jpg");
    const [placeHolderImageJP] = useState("/PlaceHolder_JP.jpg");
    const {
        tripInfo,
        setTripInfo,
        loading: loadingPage,
        error,
        notFound
    } = useTripById(id, {
        includeUserHeader: isLogged,
        userId: user
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    useEffect(() => {
        if (!tripInfo) {
            setLiked(false);
            return;
        }

        setLiked(tripInfo.userVoted || false);
    }, [tripInfo, user]);

    const isOwner = Boolean(
        tripInfo?.owner?.id !== undefined &&
        user !== null &&
        Number(tripInfo.owner.id) === Number(user)
    );

    

    // Check if user is owner or member
    const isOwnerOrMember = () => {
        if (!user || !tripInfo) return false;
        
        // Check if user is owner
        if (tripInfo.owner.id === parseInt(user)) return true;
        
        // Check if user is in member list
        return tripInfo.members.some(member => member.user.id === parseInt(user));
    };

    const canManageTripContent = isOwnerOrMember();

    const showSnackbar = (message, severity = 'info') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleVoteTrip = async () => {
        if (!user) {
            showSnackbar(t('viewTrip.loginToVote'), 'warning');
            return;
        }

        try {
            await voteTrip(id, user);
            await updateVotes();
            setLiked(prevLiked => {
                const nextLiked = !prevLiked;
                showSnackbar(nextLiked ? t('viewTrip.addedToFavorites') : t('viewTrip.removedFromFavorites'), 'success');
                return nextLiked;
            });
        } catch (error) {
            showSnackbar(t('viewTrip.voteError'), 'error');
            console.error("There was an error liking the trip!", error);
        }
    };

    const updateVotes = async () => {
        try {
            const votesTotal = await getTripVotesSummary(id);
            setTripInfo( prevTripInfo => ({
                ...prevTripInfo,
                statics: {
                    ...prevTripInfo.statics,
                    Votes: { Total: votesTotal }
                }
            }));
        } catch (error) {
            
        }
    };

    const handleEdit = () => {
        navigate(`/Edit/Trip/${id}`);
    };

    const handleEditItinerary = () => {
        navigate(`/Edit/Itinerary/${id}`);
    };

    const handleEditMembers = () => {
        navigate(`/Edit/Members/${id}`);
    };

    const handleEditGallery = () => {
        navigate(`/Edit/Trip/${id}`);
    };

    const handleAddPlace = () => {
        if (canManageTripContent) {
            setPendingPlaces([]);
            setAddPlaceModalOpen(true);
            return;
        }

        navigate(`/Edit/Itinerary/${id}`);
    };

    const handleCloseAddPlaceModal = () => {
        if (isSavingPlaces) return;
        setAddPlaceModalOpen(false);
        setPendingPlaces([]);
    };

    const handleQueuedPlaceAdd = (place) => {
        const newItem = {
            place: {
                id: place.id,
                name: place.name,
                description: place.description
            },
            initialdate: place.initialdate,
            finaldate: place.finaldate
        };

        const duplicate = pendingPlaces.some(item =>
            item.place.id === newItem.place.id &&
            item.initialdate === newItem.initialdate &&
            item.finaldate === newItem.finaldate
        );

        if (duplicate) {
            showSnackbar(t('viewTrip.duplicateQueued'), 'warning');
            return;
        }

        setPendingPlaces(prev => [...prev, newItem]);
    };

    const handleRemoveQueuedPlace = (index) => {
        setPendingPlaces(prev => prev.filter((_, itemIndex) => itemIndex !== index));
    };

    const handleSaveQueuedPlaces = async () => {
        if (!canManageTripContent) {
            showSnackbar(t('viewTrip.quickAddPermission'), 'warning');
            return;
        }

        if (pendingPlaces.length === 0) {
            showSnackbar(t('viewTrip.addAtLeastOne'), 'warning');
            return;
        }

        setIsSavingPlaces(true);

        try {
            const rq = {
                Itinerary: pendingPlaces.map(item => ({
                    placeid: item.place.id,
                    initialdate: item.initialdate,
                    finaldate: item.finaldate
                }))
            };

            await saveItinerary(id, rq, 'post');
            showSnackbar(t('viewTrip.placesAdded'), 'success');
            setAddPlaceModalOpen(false);
            setPendingPlaces([]);
            window.location.reload();
        } catch (error) {
            showSnackbar(t('viewTrip.placesAddError'), 'error');
            console.error('Error adding places to itinerary:', error);
        } finally {
            setIsSavingPlaces(false);
        }
    };

    const goToViewProfile = (userId) => {
        if (!userId) return;
        navigate('/View/User/' + userId);
    };

    const handleShare = () => {
        const tripUrl = window.location.href;
        navigator.clipboard.writeText(tripUrl).then(() => { });
    };

    const getBannerImage = () => {
        if (tripInfo?.cover_url) {
            return tripInfo.cover_url;
        }

        if (tripInfo?.gallery && tripInfo.gallery.length > 0) {
            // First, try to find the cover image
            const coverImage = tripInfo.gallery.find(img => img.iscover);
            if (coverImage) {
                return coverImage.completeurl;
            }
            // If no cover is set, use the first image
            return tripInfo.gallery[0].completeurl;
        }
        if (tripInfo?.itinerary && tripInfo.itinerary.length > 0) {
            return tripInfo.itinerary[0].place.Country.acronym === "JP" 
                ? placeHolderImageJP 
                : placeHolderImageMX;
        }
        return placeHolderImageMX;
    };

    

    if (loadingPage) {
        return <ViewTripSkeleton />;
    }
    
    if (notFound) {
        return (
            <StyledContainer>
                <Alert 
                    severity="warning" 
                    sx={warningAlertSx}
                >
                    {t('viewTrip.notFound')}
                </Alert>
            </StyledContainer>
        );
    }
    
    if (error) {
        return (
            <StyledContainer>
                <Alert 
                    severity="error" 
                    sx={errorAlertSx}
                >
                    {t('viewTrip.errorWithMessage', { message: error })}
                </Alert>
            </StyledContainer>
        );
    }
    
    if (!tripInfo) {
        return (
            <StyledContainer>
                <Alert 
                    severity="warning" 
                    sx={warningAlertSx}
                >
                    {t('viewTrip.notFound')}
                </Alert>
            </StyledContainer>
        );
    }

    const itineraryItems = Array.isArray(tripInfo?.itinerary) ? tripInfo.itinerary : [];

    const countriesVisitedMap = new Map<number, CountryVisitStat>();

    itineraryItems.forEach((item: { place?: { Country?: { id?: number | string; name?: string }; id?: number | string } }) => {
        const country = item?.place?.Country;
        const placeId = Number(item?.place?.id);
        const countryId = Number(country?.id);

        if (!countryId || !country?.name || !placeId) {
            return;
        }

        const existing = countriesVisitedMap.get(countryId) || {
            id: countryId,
            name: country.name,
            placeIds: new Set<number>()
        };

        existing.placeIds.add(placeId);
        countriesVisitedMap.set(countryId, existing);
    });

    const countriesVisitedStats = [...countriesVisitedMap.values()].map((country) => ({
        id: country.id,
        name: country.name,
        placesCount: country.placeIds.size
    }));

    const citiesVisited = [...new Set(
        itineraryItems
            .map((item) => item?.place?.City?.name)
            .filter(Boolean)
    )];

    const placeVotesMap = itineraryItems.reduce((acc, item) => {
        const placeId = item?.place?.id;
        const placeName = item?.place?.name;
        if (!placeId || !placeName) {
            return acc;
        }

        const totalVotes = Number(item?.votes?.total_votes ?? 0);
        const existing = acc.get(placeId);

        if (!existing || totalVotes > existing.totalVotes) {
            acc.set(placeId, {
                id: placeId,
                name: placeName,
                totalVotes,
                cityName: item?.place?.City?.name || t('viewTrip.unknownCity'),
                countryName: item?.place?.Country?.name || t('viewTrip.unknownCountry')
            });
        }

        return acc;
    }, new Map());

    const mostVotedPlaces = [...placeVotesMap.values()]
        .sort((a, b) => b.totalVotes - a.totalVotes)
        .slice(0, 5);

    return (
        <StyledContainer>
            
            {/* Header Section */}
            <StyledHeaderCard>
                <StyledHeaderContent>
                    <PixelTypography 
                        variant="h3" 
                        sx={tripTitleSx}
                    >
                        {tripInfo.name}
                    </PixelTypography>
                    
                    <PixelTypography 
                        variant="body1" 
                        sx={tripDescriptionSx}
                    >
                        {tripInfo.description}
                    </PixelTypography>

                    <Stack 
                        direction={{ xs: 'column', sm: 'row' }} 
                        spacing={2} 
                        justifyContent="center"
                        alignItems="center"
                    >
                        <PixelTypography 
                            variant="body2" 
                            onClick={() => goToViewProfile(tripInfo.owner.id)}
                            sx={tripOwnerSx}
                        >
                            By: {tripInfo.owner.tag}
                        </PixelTypography>
                        <PixelTypography 
                            variant="body2" 
                            sx={tripDatesSx}
                        >
                            {utils.formatDate(tripInfo.initialdate)} - {utils.formatDate(tripInfo.finaldate)}
                        </PixelTypography>
                    </Stack>
                </StyledHeaderContent>
            </StyledHeaderCard>
            <StyledBanner
                image={getBannerImage()}
            />

            {/* Members Section */}
            <StyledSectionCard>
                <StyledSectionHeader>
                    <Box sx={sectionHeaderRowSx}>
                        <PixelTypography 
                            variant="h5" 
                            sx={sectionTitleSx}
                        >
                            {t('viewTrip.members')}
                        </PixelTypography>
                        {isOwnerOrMember() && (
                            <Tooltip title={t('viewTrip.manageMembers')}>
                                <StyledActionButton
                                    onClick={handleEditMembers}
                                    size="small"
                                    sx={compactActionButtonSx}
                                >
                                    <PersonAdd sx={iconSmallSx} />
                                </StyledActionButton>
                            </Tooltip>
                        )}
                    </Box>
                </StyledSectionHeader>
                <StyledSectionContent>
                    {tripInfo.members.length !== 0 ? (
                        <ViewMemberList memberlist={tripInfo.members}/>
                    ) : (
                        <Alert 
                            severity="warning"
                            sx={emptyMembersAlertSx}
                        >
                            {t('viewTrip.noMembers')}
                        </Alert>
                    )}
                </StyledSectionContent>
            </StyledSectionCard>
            {/* Itinerary Section */}
            <StyledSectionCard>
                <StyledSectionHeader>
                    <Box sx={sectionHeaderRowSx}>
                        <PixelTypography 
                            variant="h5" 
                            sx={sectionTitleSx}
                        >
                            {t('viewTrip.itinerary')}
                        </PixelTypography>
                        {canManageTripContent && (
                            <Tooltip title={t('viewTrip.addPlace')}>
                                <StyledActionButton
                                    onClick={handleAddPlace}
                                    size="small"
                                    sx={compactActionButtonSx}
                                >
                                    <AddLocation sx={iconSmallSx} />
                                </StyledActionButton>
                            </Tooltip>
                        )}
                    </Box>
                </StyledSectionHeader>
                <StyledSectionContent>
                    <Itinerary 
                        tripinfo={tripInfo}
                        isOwnerOrMember={isOwnerOrMember()}
                        callBackView={(placeId) => {
                            if (!placeId) return;
                            navigate('/View/Place/' + placeId);
                        }}
                        callBackFavorite={async (placeId, tripId) => {
                            if (!user) {
                                showSnackbar(t('viewTrip.loginToVote'), 'warning');
                                return;
                            }
                            
                            if (isVotingPlace) {
                                return; // Prevent multiple simultaneous votes
                            }
                            
                            setIsVotingPlace(true);
                            
                            try {
                                await voteItineraryPlace(placeId, tripId, user);
                                showSnackbar(t('viewTrip.placeVoteUpdated'), 'success');
                            } catch (error) {
                                showSnackbar(t('viewTrip.voteError'), 'error');
                                console.error("There was an error voting for the place!", error);
                            } finally {
                                setIsVotingPlace(false);
                            }
                        }}
                    />
                </StyledSectionContent>
            </StyledSectionCard>
            
            {/* Itinerary Map */}
            <ItineraryMap itinerary={tripInfo?.itinerary || []} />

            {/* Countries visited */}
            <StyledSectionCard>
                <StyledSectionHeader>
                    <PixelTypography 
                        variant="h5" 
                        sx={sectionTitleSx}
                    >
                        {t('viewTrip.countriesVisited')}
                    </PixelTypography>
                </StyledSectionHeader>
                <StyledSectionContent>
                    {countriesVisitedStats.length === 0 ? (
                        <Alert severity="info">
                            {t('viewTrip.noCountries')}
                        </Alert>
                    ) : (
                        <List>
                            {countriesVisitedStats.map((country) => (
                                <ListItem key={country.id} disablePadding>
                                    <ListItemButton onClick={() => navigate(`/locations/country/${country.id}`)}>
                                        <ListItemText
                                            primary={country.name}
                                            secondary={t('viewTrip.placesVisited', { count: country.placesCount })}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </StyledSectionContent>
            </StyledSectionCard>

            {/* Trip summary */}
            <StyledSectionCard>
                <StyledSectionHeader>
                    <PixelTypography 
                        variant="h5" 
                        sx={sectionTitleSx}
                    >
                        {t('viewTrip.tripSummary')}
                    </PixelTypography>
                </StyledSectionHeader>
                <StyledSectionContent>
                    <Stack spacing={2}>
                        <Typography variant="body1">
                            {t('viewTrip.citiesVisitedCount', { count: citiesVisited.length })}
                        </Typography>
                        <Typography variant="body1">
                            {t('viewTrip.countriesVisitedCount', { count: countriesVisitedStats.length })}
                        </Typography>

                        <Box>
                            <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                {t('viewTrip.mostVotedPlaces')}
                            </Typography>
                            {mostVotedPlaces.length === 0 ? (
                                <Alert severity="info">
                                    {t('viewTrip.noPlaceVotes')}
                                </Alert>
                            ) : (
                                <List>
                                    {mostVotedPlaces.map((place, index) => (
                                        <ListItem key={place.id}>
                                            <ListItemText
                                                primary={`${index + 1}. ${place.name}`}
                                                secondary={t('viewTrip.placeVotesSummary', { city: place.cityName, country: place.countryName, count: place.totalVotes })}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </Box>
                    </Stack>
                </StyledSectionContent>
            </StyledSectionCard>
             
            {/* Gallery Section */}
            <StyledSectionCard>
                <StyledSectionHeader>
                    <Box sx={sectionHeaderRowSx}>
                        <PixelTypography 
                            variant="h5" 
                            sx={sectionTitleSx}
                        >
                            {t('viewTrip.gallery')}
                        </PixelTypography>
                        {canManageTripContent && (
                            <Tooltip title={t('viewTrip.manageGallery')}>
                                <StyledActionButton
                                    onClick={handleEditGallery}
                                    size="small"
                                    sx={compactActionButtonSx}
                                >
                                    <Edit sx={iconSmallSx} />
                                </StyledActionButton>
                            </Tooltip>
                        )}
                    </Box>
                </StyledSectionHeader>
                <StyledSectionContent>
                    <ImageCarousel
                        images={tripInfo.gallery}
                        places={(tripInfo?.itinerary || [])
                            .map((item) => item?.place)
                            .filter(Boolean)
                            .map((place) => ({
                                id: place.id,
                                name: place.name
                            }))}
                    />
                </StyledSectionContent>
            </StyledSectionCard>
            {id && <Comments key={`trip-${id}`} entity="Trips" entityId={id} />}
            {/* Actions Section */}
            <StyledActionsCard>
                <Box sx={actionsRowSx}>
                    <Tooltip title={liked ? t('viewTrip.unlike') : t('viewTrip.voteTrip')}>
                        <StyledActionButton
                            onClick={handleVoteTrip}
                            size="medium"
                        >
                            <Badge badgeContent={tripInfo.statics.Votes.Total} color="primary">
                                {liked ? <FavoriteIcon sx={likedIconSx} /> : <FavoriteBorder />}
                            </Badge>
                        </StyledActionButton>
                    </Tooltip>

                    <Tooltip title={t('viewTrip.shareTrip')}>
                        <StyledActionButton
                            onClick={handleShare}
                            size="medium"
                        >
                            <ShareIcon />
                        </StyledActionButton>
                    </Tooltip>
                    
                    {isOwner && (
                        <Tooltip title={t('viewTrip.editTrip')}>
                            <StyledActionButton
                                onClick={handleEdit}
                                size="medium"
                            >
                                <Edit />
                            </StyledActionButton>
                        </Tooltip>
                    )}
                </Box>
            </StyledActionsCard>

            <SnackbarNotification
                open={snackbar.open}
                onClose={handleCloseSnackbar}
                message={snackbar.message}
                severity={snackbar.severity}
                autoHideDuration={3000}
            />

            <Dialog
                open={addPlaceModalOpen}
                onClose={handleCloseAddPlaceModal}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    <Box sx={dialogTitleRowSx}>
                        <Typography variant="h6" sx={dialogTitleSx}>
                            {t('viewTrip.addPlaceTitle')}
                        </Typography>
                        <IconButton onClick={handleCloseAddPlaceModal} disabled={isSavingPlaces}>
                            <Close />
                        </IconButton>
                    </Box>
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={3}>
                        <Alert severity="info">
                            {t('viewTrip.addPlaceInfo')}
                        </Alert>

                        <SearchPlaces
                            callback={handleQueuedPlaceAdd}
                            itinerary={tripInfo?.itinerary || []}
                            allowRepeatedPlaces
                        />

                        <Box>
                            <Typography variant="subtitle1" sx={pendingPlacesTitleSx}>
                                {t('viewTrip.pendingPlaces', { count: pendingPlaces.length })}
                            </Typography>

                            {pendingPlaces.length === 0 ? (
                                <Alert severity="warning">{t('viewTrip.noPlacesQueued')}</Alert>
                            ) : (
                                <List sx={pendingPlacesListSx}>
                                    {pendingPlaces.map((item, index) => (
                                        <ListItem
                                            key={`${item.place.id}-${item.initialdate}-${item.finaldate}-${index}`}
                                            secondaryAction={
                                                <IconButton edge="end" onClick={() => handleRemoveQueuedPlace(index)}>
                                                    <Delete />
                                                </IconButton>
                                            }
                                        >
                                            <ListItemText
                                                primary={item.place.name}
                                                secondary={`${utils.formatDate(item.initialdate)} - ${utils.formatDate(item.finaldate)}`}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddPlaceModal} disabled={isSavingPlaces}>
                        {t('viewTrip.cancel')}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSaveQueuedPlaces}
                        disabled={isSavingPlaces || pendingPlaces.length === 0}
                    >
                        {t('viewTrip.savePlaces')}
                    </Button>
                </DialogActions>
            </Dialog>
        </StyledContainer>
    );
}

export default ViewTrip;