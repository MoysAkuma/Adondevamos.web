import React, { useMemo } from "react";
import { useTranslation } from 'react-i18next';
import GenericFilter from "../Commons/GenericFilter";

function PlaceFilter({
    searchMethod,
    countries = [],
    states = [],
    cities = [],
    facilitiesOptions = []
}){
    const { t } = useTranslation();

    // Configure filters for places
    const filterConfig = useMemo(() => [
        { 
            field: 'name', 
            label: t('search.placeName'), 
            type: 'text' 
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
            field: 'facilities', 
            label: t('places.facilities'), 
            type: 'checkbox', 
            options: facilitiesOptions 
        }
    ], [countries, states, cities, facilitiesOptions, t]);

    return (
        <GenericFilter
            onSearch={searchMethod}
            filterConfig={filterConfig}
            title={t('search.placeFilters')}
            defaultExpanded={false}
        />
    );
}

export default PlaceFilter;