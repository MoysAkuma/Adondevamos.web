import React from "react";
import { useTranslation } from 'react-i18next';
import { Typography } from '@mui/material';

import 
    {
        MenuItem,
        Select
    } from '@mui/material';

function CountriesSelectList({ val, onChangecall, catCountries}){
    const { t } = useTranslation();
    return (
        <>
        <Typography 
            variant="subtitle1" 
            component="p" 
            gutterBottom 
            align="left">
          {t('common.country')}
        </Typography>
        <Select
            id="countryid"
            name="countryid"
            value={val}
            onChange={onChangecall}
            fullWidth
            size="small"
            variant="standard"
            >
                <MenuItem value={0}>-- {t('common.selectCountry')} --</MenuItem>
            {
                catCountries?.map(
                    (option) => (
                        <MenuItem 
                        key={option.id} 
                        value={option.id}
                        >
                            {option.name}
                        </MenuItem>
                    )
                )
            }
        </Select>
        </>
        
    );
}

export default CountriesSelectList;