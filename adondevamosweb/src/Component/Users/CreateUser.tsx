import React, 
    { useState, 
    useEffect } from "react";
import axios from 'axios';
import 
    {
        useMediaQuery,
        useTheme,
        CircularProgress,
        Typography,
        Box,
        Alert,
        Snackbar,
        Checkbox,
        Link
    } from '@mui/material';
import { Person } from '@mui/icons-material';

import FormUser from "./FormUser";
import config from "../../Resources/config";
import useCatalogues from "../../hooks/useCatalogues";
import { Trans, useTranslation } from 'react-i18next';
import TermsModal from '../Commons/TermsModal';
import privacyPolicy from '../../Resources/privacyPolicy.json';
import {
    StyledContainer,
    StyledHeaderCard,
    StyledHeaderContent,
    StyledFormCard,
    StyledFormContent,
    PixelTypography,
    PixelButton,
    StyledAlert,
    loadingContainerSx,
    loadingSpinnerSx,
    titleSx,
    subtitleSx,
    formSx,
    consentRowSx,
    consentTextSx,
    policyNoticeSx,
    policySectionSx,
    notificationSx,
} from '../../Css/CreateUser.styles';

function CreateUser(){
    const { t, i18n } = useTranslation();
    const policy = i18n.resolvedLanguage?.startsWith('es') ? privacyPolicy.es : privacyPolicy.en;
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [loading, setLoading] = useState(true);
    //URLS
    const URLsCatalogService =
        {
            Catalogues:`${config.api.baseUrl}${config.api.endpoints.Catalogues}`,
            Users : `${config.api.baseUrl}${config.api.endpoints.Users}`
        }

    //Password
    const [confirmPassword, setConfirmPassword] = useState('');

    //AllCatalogues
    const [allCatalogues, setAllCatalogues] = useState({});

    // user info
    const [formCreateUser, setFormCreateUser] = useState({
        name: '',
        secondname:'',
        lastname:'',
        countryid: 0,
        stateid: 0,
        cityid: 0,
        description: '',
        email:'',
        tag:'',
        password:''
    });

    // Location state
    const [locationValues, setLocationValues] = useState({
        countryid: 0,
        stateid: 0,
        cityid: 0
    });
 
    //update request
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormCreateUser(prev => ({
          ...prev,
          [name]: value
        }));
    };

    const handleChangeConfirmPassword = (e) => {
        const { value } = e.target;
        setConfirmPassword(value);
    }

    // Handle location changes
    const handleLocationChange = (newLocationValues) => {
        setLocationValues(newLocationValues);
        setFormCreateUser(prev => ({
            ...prev,
            countryid: newLocationValues.countryid,
            stateid: newLocationValues.stateid,
            cityid: newLocationValues.cityid
        }));
    };
    
    // UI state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<{ key: string } | { message: string } | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [consent, setConsent] = useState(false);
    const [termsOpen, setTermsOpen] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null);
        setSubmitSuccess(false);
        try {

        if (!consent) {
            setSubmitError({ key: 'users.consentRequired' });
            return;
        }

        // Validate for field Name
        if (!formCreateUser.name.trim()) {
            setSubmitError({ key: 'users.nameRequired' });
            return;
        }

        // Validate for field Last Name
        if (!formCreateUser.lastname.trim()) {
            setSubmitError({ key: 'users.lastNameRequired' });
            return;
        
        }
        
        // Validate for field Tag
        if (!formCreateUser.tag.trim()) {
            setSubmitError({ key: 'users.tagRequired' });
            return;
        }

        // Validate for field Password
        if (!formCreateUser.password.trim()) {
            setSubmitError({ key: 'auth.passwordRequired' });
            return;
        }

        if (formCreateUser.password.trim() !== confirmPassword) {
            setSubmitError({ key: 'users.passwordsDoNotMatch' });
            return;
        }

        // Validate for field Email
        if (!formCreateUser.email.trim()) {
            setSubmitError({ key: 'users.emailRequired' });
            return;
        }

        // Validate for field Country
        if (!formCreateUser.countryid) {
            setSubmitError({ key: 'users.countryRequired' });
            return;
        }

        // Validate for field State
        if (!formCreateUser.stateid) {
            setSubmitError({ key: 'users.stateRequired' });
            return;
        }

        // Validate for field City
        if (!formCreateUser.cityid) {
            setSubmitError({ key: 'users.cityRequired' });
            return;
        }
        
        // API call to create user
        const response = await axios.post(URLsCatalogService.Users, {
            name: formCreateUser.name.trim(),
            secondname: formCreateUser.secondname.trim(),
            lastname: formCreateUser.lastname.trim(),
            countryid: formCreateUser.countryid,
            stateid: formCreateUser.stateid,
            cityid: formCreateUser.cityid,
            description:formCreateUser.description,
            email:formCreateUser.email,
            tag: formCreateUser.tag,
            password:formCreateUser.password
        }, {
            headers: {
            'Content-Type': 'application/json',
            // 'Authorization': 'Bearer your-token-here' // Add if needed
            }
        });

        //handle response
        if (response.status !== 201) {
            setSubmitError({ key: 'users.createFailed' });
            return;
        } else {
            setSubmitSuccess(true);
        }
        // Reset form after successful submission
        resetForm();
        
        } catch (error) {
            const responseMessage = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
            const message = typeof responseMessage === 'string' && responseMessage
                ? responseMessage
                : error instanceof Error ? error.message : '';
            if (message === 'Email already exists') {
                setSubmitError({ key: 'users.emailTaken' });
            } else if (message === 'Tag already exists') {
                setSubmitError({ key: 'users.tagTaken' });
            } else {
                setSubmitError(message ? { message } : { key: 'users.createFailed' });
            }
            console.error('Error creating user:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormCreateUser({
            name: '',
            secondname:'',
            lastname:'',
            countryid: 0,
            stateid: 0,
            cityid: 0,
            description: '',
            email:'',
            tag:'',
            password:''
        });
        setLocationValues({
            countryid: 0,
            stateid: 0,
            cityid: 0
        });
        setConfirmPassword('');
        setConsent(false);
    };

    const { catalogues, loading: cataloguesLoading } = useCatalogues();

    useEffect(() => {
        if (!cataloguesLoading) {
            setAllCatalogues(catalogues);
            setLoading(false);
        }
    }, [cataloguesLoading, catalogues]);

    if (loading) {
        return (
            <StyledContainer sx={loadingContainerSx}>
                <CircularProgress sx={loadingSpinnerSx} />
            </StyledContainer>
        );
    }
    
    return (
        <StyledContainer>
            {/* Header Section */}
            <StyledHeaderCard>
                <StyledHeaderContent>
                    <PixelTypography 
                        variant="h4" 
                        sx={titleSx}
                    >
                        {t('auth.createAccount')}
                    </PixelTypography>
                    <PixelTypography 
                        variant="body2" 
                        sx={subtitleSx}
                    >
                        {t('users.joinCommunity')}
                    </PixelTypography>
                </StyledHeaderContent>
            </StyledHeaderCard>

            {/* Form Section */}
            <StyledFormCard>
                <StyledFormContent>
                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        autoComplete="off"
                        sx={formSx}
                    >
                        <FormUser
                            formUser={formCreateUser}
                            handleChange={handleChange}
                            id={null}
                            allCatalogues={allCatalogues}
                            locationValues={locationValues}
                            onLocationChange={handleLocationChange}
                            confirmPassword={confirmPassword}
                            onConfirmPasswordChange={handleChangeConfirmPassword}
                            size={isMobile ? 'small' : 'medium'}
                        />

                        <Box sx={consentRowSx}>
                            <Checkbox
                                id="privacy-consent"
                                checked={consent}
                                onChange={(event) => setConsent(event.target.checked)}
                                required
                                slotProps={{ input: { 'aria-labelledby': 'privacy-consent-text' } }}
                            />
                            <Typography id="privacy-consent-text" component="span" sx={consentTextSx}>
                                <Trans
                                    i18nKey="users.consentText"
                                    components={{
                                        label: <label htmlFor="privacy-consent" />,
                                        terms: <Link component="button" type="button" onClick={() => setTermsOpen(true)} />,
                                    }}
                                />
                            </Typography>
                        </Box>

                        <PixelButton 
                            type="submit" 
                            disabled={isSubmitting}
                            fullWidth
                            startIcon={<Person/>}
                        >
                            {isSubmitting ? t('users.creatingAccount') : t('auth.createAccount')}
                        </PixelButton>
                    </Box>
                </StyledFormContent>
            </StyledFormCard>

            <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} title={policy.title}>
                <Alert severity="warning" sx={policyNoticeSx}>{policy.notice}</Alert>
                {policy.sections.map((section) => (
                    <Box key={section.title} sx={policySectionSx}>
                        <Typography variant="h6" gutterBottom>{section.title}</Typography>
                        <Typography>{section.body}</Typography>
                    </Box>
                ))}
            </TermsModal>

            {/* Error Snackbar */}
            <Snackbar
                open={!!submitError}
                autoHideDuration={6000}
                onClose={() => setSubmitError(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <StyledAlert 
                    onClose={() => setSubmitError(null)}
                    severity="error" 
                    sx={notificationSx}
                >
                    {submitError && ('key' in submitError
                        ? t(submitError.key)
                        : t('users.createErrorWithMessage', { message: submitError.message }))}
                </StyledAlert>
            </Snackbar>

            {/* Success Snackbar */}
            <Snackbar
                open={submitSuccess}
                autoHideDuration={6000}
                onClose={() => setSubmitSuccess(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <StyledAlert 
                    onClose={() => setSubmitSuccess(false)} 
                    severity="success" 
                    sx={notificationSx}
                >
                    {t('users.createSuccess')}
                </StyledAlert>
            </Snackbar>
        </StyledContainer>
    );
}

export default CreateUser;