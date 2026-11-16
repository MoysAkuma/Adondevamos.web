import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Snackbar, Alert, Box } from "@mui/material";
import axios from 'axios';

import config from "../Resources/config";
import TripFilters from "../Component/Trips/TripFilters";
import PlaceFilter from "../Component/Places/PlaceFilter";
import CenteredTemplate from "../Component/Commons/CenteredTemplate";
import TripCard from "../Component/Trips/TripCard";
import PlaceCard from "../Component/Places/PlaceCard";
import Pagination from "../Component/Commons/Pagination";
import usePlaceQueryApi from '../hooks/Places/usePlaceQueryApi';
import useTripQueryApi from '../hooks/Trips/useTripQueryApi';
import { useTranslation } from 'react-i18next';
import {
    PixelTypography,
    StyledContainer,
    StyledHeaderCard,
    StyledHeaderContent,
    StyledFiltersCard,
    StyledFiltersHeader,
    StyledFiltersContent,
    StyledResultsCard,
    StyledResultsContent,
    searchHeaderTitleSx,
    searchFilterTitleSx,
    searchResultsGridSx,
    searchAlertSx,
} from '../Css/Search.styles';


// Maps a search result to the shape TripCard expects. Search results don't include
// itinerary or votes, so those stay empty.
const toTripCardInfo = (trip) => ({
    id: trip.id,
    name: trip.name,
    description: trip.description || "",
    initialdate: trip.initialdate,
    finaldate: trip.finaldate || trip.initialdate,
    owner: {
        id: trip.owner?.id ?? trip.ownerid,
        name: trip.owner?.name || "",
        lastname: trip.owner?.lastname || "",
        tag: trip.owner?.tag || "",
        pictureurl: trip.owner?.pictureurl || ""
    },
    statics: { Votes: { Total: 0 } },
    itinerary: [],
    members: [],
    userVoted: false,
    gallery: trip.gallery || []
});

export default function Search() {
    const { t } = useTranslation();
    //Module to show the search page
    const { opt } = useParams();

    const searchType = opt === 'Trips' ? t('navigation.trips').toLocaleLowerCase() : t('navigation.places').toLocaleLowerCase();
    const pageTitle = t('search.pageTitle', { type: searchType });
    useSeoMeta({
        title: pageTitle,
        description: t('search.pageDescription', { type: searchType }),
        ogTitle: pageTitle,
    });

    const { searchPlaces } = usePlaceQueryApi();
    const { searchTrips } = useTripQueryApi();
    
    // Trips and places are both paginated by the API, so only the current page is kept in state
    const [tripsResults, setTripsResults] = useState([]);
    const [tripsPageInfo, setTripsPageInfo] = useState(null);
    const [tripsQuery, setTripsQuery] = useState({ filters: {}, limit: 10 });
    const [placesResults, setPlacesResults] = useState([]);
    const [placesPageInfo, setPlacesPageInfo] = useState(null);
    const [placesQuery, setPlacesQuery] = useState({ filters: {}, limit: 10 });
    
    // Pagination configuration
    const paginationConfig = {
        pageSizeOptions: [5, 10, 20, 50]
    };
    
    // Pagination hooks for both trips and places
    const fetchTrips = async (filters, page, limit) => {
        try {
            const response = await searchTrips(filters, page, limit);
            setTripsResults(response.data?.info || []);
            setTripsPageInfo(response.data?.pagination || null);
            setTripsQuery({ filters, limit });
            return { success: true };
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || err.message || 'Search failed';
            if (status === 404) {
                setTripsResults([]);
                setTripsPageInfo(null);
            }
            return { success: false, error: { message, status } };
        }
    };

    // Same shape as usePagination's return value, driven by the API's pagination object
    const tripsPageNumber = tripsPageInfo?.page ?? 1;
    const tripsItemsPerPage = tripsPageInfo?.limit ?? tripsQuery.limit;
    const tripsTotalItems = tripsPageInfo?.totalCount ?? 0;
    const tripsTotalPages = tripsPageInfo?.totalPages ?? 0;
    const tripsHasNext = tripsPageInfo?.hasNextPage ?? false;
    const tripsHasPrev = tripsPageInfo?.hasPreviousPage ?? false;
    const goToTripsPage = (page) => fetchTrips(tripsQuery.filters, page, tripsItemsPerPage);

    const tripsPagination = {
        currentPage: tripsPageNumber,
        totalPages: tripsTotalPages,
        itemsPerPage: tripsItemsPerPage,
        pageSizeOptions: paginationConfig.pageSizeOptions,
        totalItems: tripsTotalItems,
        startItem: Math.min((tripsPageNumber - 1) * tripsItemsPerPage + 1, tripsTotalItems),
        endItem: Math.min(tripsPageNumber * tripsItemsPerPage, tripsTotalItems),
        hasNextPage: tripsHasNext,
        hasPrevPage: tripsHasPrev,
        goToPage: goToTripsPage,
        nextPage: () => tripsHasNext && goToTripsPage(tripsPageNumber + 1),
        prevPage: () => tripsHasPrev && goToTripsPage(tripsPageNumber - 1),
        goToFirstPage: () => goToTripsPage(1),
        goToLastPage: () => goToTripsPage(tripsTotalPages),
        changeItemsPerPage: (limit) => fetchTrips(tripsQuery.filters, 1, limit),
        getPageNumbers: () => {
            const pages = [];
            const showPages = 5;
            let startPage = Math.max(1, tripsPageNumber - Math.floor(showPages / 2));
            const endPage = Math.min(tripsTotalPages, startPage + showPages - 1);
            if (endPage - startPage < showPages - 1) {
                startPage = Math.max(1, endPage - showPages + 1);
            }
            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }
            return pages;
        }
    };
    const fetchPlaces = async (filters, page, limit) => {
        try {
            const response = await searchPlaces(filters, page, limit);
            setPlacesResults(response.data?.info || []);
            setPlacesPageInfo(response.data?.pagination || null);
            setPlacesQuery({ filters, limit });
            return { success: true, totalCount: response.data?.pagination?.totalCount ?? 0 };
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || err.message || 'Search failed';
            if (status === 404) {
                setPlacesResults([]);
                setPlacesPageInfo(null);
            }
            return { success: false, error: { message, status } };
        }
    };

    const placesPageNumber = placesPageInfo?.page ?? 1;
    const placesItemsPerPage = placesPageInfo?.limit ?? placesQuery.limit;
    const placesTotalItems = placesPageInfo?.totalCount ?? 0;
    const placesTotalPages = placesPageInfo?.totalPages ?? 0;
    const placesHasNext = placesPageInfo?.hasNextPage ?? false;
    const placesHasPrev = placesPageInfo?.hasPreviousPage ?? false;
    const goToPlacesPage = (page) => fetchPlaces(placesQuery.filters, page, placesItemsPerPage);

    const placesPagination = {
        currentPage: placesPageNumber,
        totalPages: placesTotalPages,
        itemsPerPage: placesItemsPerPage,
        pageSizeOptions: paginationConfig.pageSizeOptions,
        totalItems: placesTotalItems,
        startItem: Math.min((placesPageNumber - 1) * placesItemsPerPage + 1, placesTotalItems),
        endItem: Math.min(placesPageNumber * placesItemsPerPage, placesTotalItems),
        hasNextPage: placesHasNext,
        hasPrevPage: placesHasPrev,
        goToPage: goToPlacesPage,
        nextPage: () => placesHasNext && goToPlacesPage(placesPageNumber + 1),
        prevPage: () => placesHasPrev && goToPlacesPage(placesPageNumber - 1),
        goToFirstPage: () => goToPlacesPage(1),
        goToLastPage: () => goToPlacesPage(placesTotalPages),
        changeItemsPerPage: (limit) => fetchPlaces(placesQuery.filters, 1, limit),
        getPageNumbers: () => {
            const pages = [];
            const showPages = 5;
            let startPage = Math.max(1, placesPageNumber - Math.floor(showPages / 2));
            const endPage = Math.min(placesTotalPages, startPage + showPages - 1);
            if (endPage - startPage < showPages - 1) {
                startPage = Math.max(1, endPage - showPages + 1);
            }
            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }
            return pages;
        }
    };
    
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });
    const [catalogues, setCatalogues] = useState({
        countries: [],
        states: [],
        cities: [],
        facilities: []
    });
    
    // Determine which search and pagination to use based on the current option
    const searchResults = opt === "Trips" ? tripsResults : placesResults;
    
    useEffect(() => {
        // Fetch catalogues data once when component mounts
        axios.get(`${config.api.baseUrl}${config.api.endpoints.Catalogues}/all`)
            .then((response) => {
                setCatalogues(response.data.info);
            })
            .catch((error) => {
                console.error("Error fetching catalogues:", error);
            });
    }, []);
    
    const controlViewOption = (opt) => {
        if (opt === "Trips") {
            return (
                <>
                    <StyledFiltersCard>
                        <StyledFiltersHeader>
                            <PixelTypography 
                                variant="h6" 
                                sx={searchFilterTitleSx}
                            >
                                {t('search.tripFilters')}
                            </PixelTypography>
                        </StyledFiltersHeader>
                        <StyledFiltersContent>
                            <TripFilters searchMethod={searchTripsByFilters} />
                        </StyledFiltersContent>
                    </StyledFiltersCard>
                    {(searchResults.length !== 0) && controlViewResult(opt)}
                </>
            );
        }
        if (opt === "Places"){
            return (
                <>
                    <StyledFiltersCard>
                        <StyledFiltersHeader>
                            <PixelTypography 
                                variant="h6" 
                                sx={searchFilterTitleSx}
                            >
                                {t('search.placeFilters')}
                            </PixelTypography>
                        </StyledFiltersHeader>
                        <StyledFiltersContent>
                            <PlaceFilter 
                                searchMethod={searchPlacessByFilters}
                                countries={catalogues.countries}
                                states={catalogues.states}
                                cities={catalogues.cities}
                                facilitiesOptions={catalogues.facilities}
                            />
                        </StyledFiltersContent>
                    </StyledFiltersCard>
                    {(searchResults.length !== 0) && controlViewResult(opt)}
                </>
            );
        }
    }

    const controlViewResult = (opt) => {
        if (searchResults.length === 0 ) return <></>;
        if (opt === "Trips") {
            return (
                <>
                    <StyledResultsCard>
                        <StyledResultsContent>
                            <Box
                                sx={searchResultsGridSx}
                            >
                                {tripsResults.map((trip) => (
                                    <TripCard key={trip.id} tripinfo={toTripCardInfo(trip)} />
                                ))}
                            </Box>
                        </StyledResultsContent>
                    </StyledResultsCard>
                    <Pagination
                        currentPage={tripsPagination.currentPage}
                        totalPages={tripsPagination.totalPages}
                        itemsPerPage={tripsPagination.itemsPerPage}
                        pageSizeOptions={tripsPagination.pageSizeOptions}
                        totalItems={tripsPagination.totalItems}
                        startItem={tripsPagination.startItem}
                        endItem={tripsPagination.endItem}
                        hasNextPage={tripsPagination.hasNextPage}
                        hasPrevPage={tripsPagination.hasPrevPage}
                        goToPage={tripsPagination.goToPage}
                        nextPage={tripsPagination.nextPage}
                        prevPage={tripsPagination.prevPage}
                        goToFirstPage={tripsPagination.goToFirstPage}
                        goToLastPage={tripsPagination.goToLastPage}
                        changeItemsPerPage={tripsPagination.changeItemsPerPage}
                        getPageNumbers={tripsPagination.getPageNumbers}
                        showFirstLast={true}
                        showPageSize={true}
                        showInfo={true}
                    />
                </>
            );
        }
        if(opt === "Places"){
            return (
                <>
                    <StyledResultsCard>
                        <StyledResultsContent>
                            <Box
                                sx={searchResultsGridSx}
                            >
                                {placesResults.map((place) => (
                                    <PlaceCard key={place.id} placeinfo={place} />
                                ))}
                            </Box>
                        </StyledResultsContent>
                    </StyledResultsCard>
                    <Pagination
                        currentPage={placesPagination.currentPage}
                        totalPages={placesPagination.totalPages}
                        itemsPerPage={placesPagination.itemsPerPage}
                        pageSizeOptions={placesPagination.pageSizeOptions}
                        totalItems={placesPagination.totalItems}
                        startItem={placesPagination.startItem}
                        endItem={placesPagination.endItem}
                        hasNextPage={placesPagination.hasNextPage}
                        hasPrevPage={placesPagination.hasPrevPage}
                        goToPage={placesPagination.goToPage}
                        nextPage={placesPagination.nextPage}
                        prevPage={placesPagination.prevPage}
                        goToFirstPage={placesPagination.goToFirstPage}
                        goToLastPage={placesPagination.goToLastPage}
                        changeItemsPerPage={placesPagination.changeItemsPerPage}
                        getPageNumbers={placesPagination.getPageNumbers}
                        showFirstLast={true}
                        showPageSize={true}
                        showInfo={true}
                    />
                </>
            );
        }
    }
    
    const searchTripsByFilters = async (filters) => {
        const result = await fetchTrips(filters, 1, tripsQuery.limit);
        
        if (!result.success) {
            if (result.error.status === 404) {
                setSnackbar({ open: true, message: t('search.noTripsFound'), severity: 'info' });
            } else {
                console.error("Error searching trips:", result.error);
                setSnackbar({ open: true, message: t('search.tripSearchError'), severity: 'error' });
            }
        }
    }

    const searchPlacessByFilters = async (filters) => {
        const result = await fetchPlaces(filters, 1, placesQuery.limit);
        if (result.success && result.totalCount === 0) {
            setSnackbar({ open: true, message: t('search.noPlacesFound'), severity: 'info' });
            return;
        }
        
        if (!result.success) {
            if (result.error.status === 404) {
                setSnackbar({ open: true, message: t('search.noPlacesFound'), severity: 'info' });
            } else {
                console.error("Error searching places:", result.error);
                setSnackbar({ open: true, message: t('search.placeSearchError'), severity: 'error' });
            }
        }
    }

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <>
            <CenteredTemplate>
                <StyledContainer>
                    {/* Header Section */}
                    <StyledHeaderCard>
                        <StyledHeaderContent>
                            <PixelTypography 
                                variant="h4" 
                                sx={searchHeaderTitleSx}
                            >
                                {t('search.discover', { type: opt === 'Trips' ? t('navigation.trips') : t('navigation.places') })}
                            </PixelTypography>
                        </StyledHeaderContent>
                    </StyledHeaderCard>
                    
                    {/* Search Content */}
                    {controlViewOption(opt)}
                </StyledContainer>
            </CenteredTemplate>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={searchAlertSx}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
}