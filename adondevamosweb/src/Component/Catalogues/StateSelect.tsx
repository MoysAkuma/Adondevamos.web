import React from "react";
import { useTranslation } from 'react-i18next';

import 
    {
        Menu,
        MenuItem,
        Select,
        Typography
    } from '@mui/material';

function StateSelect({ val, onChangecall, catStates}){
    const { t } = useTranslation();
    return (
        catStates.length > 0 ? (
            <>
                <Typography 
                variant="subtitle1" 
                component="p" 
                gutterBottom 
                align="left">
                    {t('common.state')}
                </Typography>
                <Select
                id="stateid"
                name="stateid"
                value={val}
                onChange={onChangecall}
                fullWidth
                variant="standard"
                >
                    <MenuItem value={0}>-- {t('common.selectState')} --</MenuItem>
                {  
                    catStates.map(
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
            </Select> </>
        ) : (<></>)
    );
}

export default StateSelect;