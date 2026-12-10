import React from "react";
import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { CircularProgress, Box, Typography } from "@mui/material";
import axios from 'axios';

import config from "../Resources/config";
import CenteredTemplate from "../Component/Commons/CenteredTemplate";
import EditTrip from "../Component/Trips/EditTrip";
import EditItinerary from "../Component/Trips/EditItinerary";
import EditMembers from "../Component/Trips/EditMembers";
import EditUser from "../Component/Users/EditUser";
import EditPlace from "../Component/Places/EditPlace";
import { useAuth } from '../context/AuthContext';
import useCatalogues from "../hooks/useCatalogues";
import { useTranslation } from 'react-i18next';

export default function Edit() {
    const { t } = useTranslation();
    //Module to show the search page
    const { opt } = useParams();

    const titleMap: Record<string, string> = { Trip: 'Edit Trip', Itinerary: 'Edit Itinerary', Members: 'Edit Members', Place: t('places.editTitle'), Profile: 'Edit Profile' };
    const pageTitle = `${titleMap[opt ?? ''] ?? 'Edit'} - AdondeVamos`;
    useSeoMeta({ title: pageTitle, ogTitle: pageTitle });

    // Get catalogues from hook
    const { catalogues, loading: cataloguesLoading } = useCatalogues();

    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [facilities, setFacilities] = useState([]);
    const [loading, setLoading] = useState(true);

    const URLsCatalogService =
    {
        Catalogues:`${config.api.baseUrl}${config.api.endpoints.Catalogues}`,
        Users : `${config.api.baseUrl}${config.api.endpoints.Users}`
    };

    const controlViewOption = (opt) => {
        
        if (opt === "Trip") {
            return <>
                <EditTrip />
            </>;
        }
        if (opt === "Itinerary") {
            return <>
                <EditItinerary />
            </>;
        }
        if (opt === "Members") {
            return <>
                <EditMembers />
            </>;
        }
        if (opt === "Place") {
            return <>
                <EditPlace
                    catCountries={countries}
                    catStates={states}
                    catCities={cities}
                    catFacilities={facilities}
                />
            </>;
        }
        if (opt === "Profile") {
            return <>
                <EditUser />
            </>;
        }
        return <>
            <img src="/UnderConstruction.png" 
                alt="404 Not Found" 
                style={{ display: 'block', margin: '0 auto', maxWidth: '100%' }} 
            />
        </>
    }
    useEffect(() => {
        if (!cataloguesLoading) {
            setCountries(catalogues.countries);
            setStates(catalogues.states);
            setCities(catalogues.cities);
            setFacilities(catalogues.facilities);
            setLoading(false);
        }
    }, [cataloguesLoading, catalogues]);

    if (loading) {
        return <CircularProgress />;
    }
    return (
        <CenteredTemplate>
            <>
                {controlViewOption(opt)}
            </>
        </CenteredTemplate>
    );
}