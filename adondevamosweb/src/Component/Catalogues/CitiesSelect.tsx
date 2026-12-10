import React from "react";
import { useTranslation } from 'react-i18next';
import 
    {
        MenuItem,
        Select,
        FormControl,
        FormHelperText,
        Typography
} from '@mui/material';

function CitiesSelect({ val, onChangecall, catCities}){
    const { t } = useTranslation();
    return (
    <>
        <Typography 
            variant="subtitle1" 
            component="p" 
            gutterBottom 
            align="left">
            {t('common.city')}
        </Typography>
        <Select
            id="cityid"
            name="cityid"
            value={val}
            onChange={onChangecall}
            fullWidth
            variant="standard"
            size="small"
            >
            {  
                catCities?.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                {option.name}
                </MenuItem>
            ))
            }
        </Select>
        </>
    );
}

export default CitiesSelect;