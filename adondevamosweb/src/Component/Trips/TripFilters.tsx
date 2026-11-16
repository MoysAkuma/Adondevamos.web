import React, { useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import GenericFilter from '../Commons/GenericFilter';
import useCatalogues from '../../hooks/useCatalogues';

export default function TripFilters({ searchMethod }) {
    const { t } = useTranslation();
    const { isLogged, loading } = useAuth();
    const { countries, states, cities } = useCatalogues();

    // Configure filters for trips
    const filterConfig = useMemo(() => [
        { 
            field: 'name', 
            label: t('trips.tripName'), 
            type: 'text' 
        },
        { 
            field: 'initialdate', 
            label: t('trips.initialDate'), 
            type: 'date' 
        },
        { 
            field: 'finaldate', 
            label: t('trips.finalDate'), 
            type: 'date' 
        },
        { 
            field: 'countryid', 
            label: t('common.country'), 
            type: 'select', 
            options: countries,
            cascade: {
                resetFields: ['stateid', 'cityid'],
                filterField: 'stateid',
                sourceField: 'countryid',
                sourceData: states,
                subsequentFilters: ['cityid']
            }
        },
        { 
            field: 'stateid', 
            label: t('common.state'), 
            type: 'select', 
            options: states,
            cascade: {
                resetFields: ['cityid'],
                filterField: 'cityid',
                sourceField: 'stateid',
                sourceData: cities
            }
        },
        { 
            field: 'cityid', 
            label: t('common.city'), 
            type: 'select', 
            options: cities 
        },
        { 
            field: 'mytrips', 
            label: t('trips.myTrips'), 
            type: 'checkbox',
            requireAuth: true
        },
        { 
            field: 'membertrips', 
            label: t('trips.memberTrips'), 
            type: 'checkbox',
            requireAuth: true
        }
    ], [countries, states, cities, t]);

    return (
        <GenericFilter
            onSearch={searchMethod}
            filterConfig={filterConfig}
            title={t('search.tripFilters')}
            defaultExpanded={false}
            showAuthFilters={isLogged && !loading}
        />
    );
}
