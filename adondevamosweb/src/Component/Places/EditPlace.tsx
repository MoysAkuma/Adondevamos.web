/** @jsxRuntime classic */
import React, { useState, useEffect } from 'react';
import 
    {
        TextField, 
        Button,
        useMediaQuery,
        useTheme,
        Typography,
        Box,
        FormControlLabel,
        Checkbox,
        CircularProgress,
        Skeleton
} from '@mui/material';

import { Save } from '@mui/icons-material';
import CountriesSelectList from "../Catalogues/CountriesSelectList";
import StateSelect from "../Catalogues/StateSelect";
import CitiesSelect from "../Catalogues/CitiesSelect";
import SnackbarNotification from "../Commons/SnackbarNotification";
import LocationPicker from '../Commons/LocationPicker';
import FacilityIcon from '../Commons/FacilityIcon';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import GalleryListManager from '../Commons/GalleryListManager';
import useGalleryUpload from '../../hooks/useGalleryUpload';
import usePlaceMutationApi from '../../hooks/Places/usePlaceMutationApi';
import usePlaceDetailsApi from '../../hooks/Places/usePlaceDetailsApi';
import { buildGalleryMetadataSnapshot, normalizeGalleryMetadataForUpdate } from '../Trips/tripGallery.utils';
import { useTranslation } from 'react-i18next';

function EditPlace({
    catCountries,
    catStates,
    catCities,
    catFacilities
}) {
  const { t } = useTranslation();
  const { loading } = useAuth();
  const { uploadImages, isUploading } = useGalleryUpload();
  const { updatePlace } = usePlaceMutationApi();
  const { getPlace, saveFacilities, saveGalleryImages, saveGalleryMetadata, removeGalleryImage, setCoverImage } = usePlaceDetailsApi();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Place id
  const { id } = useParams();

  //filtered data
  const [filteredStates, setFilteredStates] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);

  const [errors, setErrors] = useState({
    place: false,
    facilities: false
  });

  // State to track checked options
  const [checkedFacilities, setCheckedFacilities] = useState({});

  // Added images
  const [addedImages, setAddedImages] = useState([]);
  const [coverImageId, setCoverImageId] = useState(null);
  const [coverImageIndex, setCoverImageIndex] = useState(null);

  const facilitiesChange = (event) => {
    setCheckedFacilities({
      ...checkedFacilities,
      [event.target.name]: event.target.checked,
    });
  };

  // Place info
  const [formEditPlace, setFormEditPlace] = useState({
    name: '',
    countryid: '',
    stateid: '',
    cityid: '',
    description: '',
    address: '',
    ispublic: false,
    latitude: 24.8091,
    longitude: -107.3940
  });

  // Copy of original place info for comparison
  const [originalPlace, setOriginalPlace] = useState(null);
  // Gallery metadata snapshot taken on load, used to detect edited photo details
  const [initialGallerySnapshot, setInitialGallerySnapshot] = useState('');

  // UI state
  const [isLoadingPlace, setIsLoadingPlace] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [messageSnack, setMessageSnack] = useState('');

  // Update request
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormEditPlace(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => { 
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      // Validate for field PlaceName
      if (!formEditPlace.name.trim()) {
        throw new Error(t('places.nameRequired'));
      }

      // Validate for field Description
      if (!formEditPlace.description.trim()) {
        throw new Error(t('places.descriptionRequired'));
      }

      // Validate for field Address
      if (!formEditPlace.address.trim()) {
        throw new Error(t('places.addressRequired'));
      }

      // Validate for field Country
      if (!formEditPlace.countryid) {
        throw new Error(t('places.countryRequired'));
      }

      // Validate for field State
      if (!formEditPlace.stateid) {
        throw new Error(t('places.stateRequired'));
      }

      // Validate for field City
      if (!formEditPlace.cityid) {
        throw new Error(t('places.cityRequired'));
      }

      // API call to update place
      const response = await updatePlace(id, {
        name: formEditPlace.name.trim(),
        countryid: formEditPlace.countryid,
        stateid: formEditPlace.stateid,
        cityid: formEditPlace.cityid,
        description: formEditPlace.description,
        address: formEditPlace.address,
        ispublic: formEditPlace.ispublic,
        latitude: formEditPlace.latitude,
        longitude: formEditPlace.longitude
      });

      if (response.status === 200 || response.status === 201) {
        setMessageSnack(t('places.infoUpdated'));
      }

      if (JSON.stringify(originalPlace?.facilities) !== JSON.stringify(checkedFacilities)) {
        await saveSelectedFacilities();
      }

      const galleryItems = originalPlace?.gallery || [];
      if (galleryItems.length > 0 && buildGalleryMetadataSnapshot(galleryItems) !== initialGallerySnapshot) {
        await saveGalleryMetadata(id, {
          images: normalizeGalleryMetadataForUpdate(galleryItems)
        });
        setInitialGallerySnapshot(buildGalleryMetadataSnapshot(galleryItems));
        setMessageSnack(t('places.photoDetailsUpdated'));
      }

      if (addedImages.length > 0) {
        await uploadImages({
          images: addedImages,
          context: {},
          coverImageIndex: coverImageIndex,
          uploadRequest: (payload: any) => saveGalleryImages(id, payload),
          buildPayload: (normalizedImages: { data: any; mimetype: any; extension: any }[], _uploadContext: any, coverIdx: number | null) => ({
            images: normalizedImages.map((image, index) => ({
              data: image.data,
              mimetype: image.mimetype,
              extension: image.extension,
              iscover: coverIdx !== null && index === coverIdx
            }))
          })
        });
        setMessageSnack(t('places.photosAdded'));
      }

      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/View/Place/' + id);
      }, 3000);
    } catch (error) {
      setSubmitError(error.response?.data?.message || error.message);
      setMessageSnack(t('places.updateError', { message: error.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle select controller
  const handleSelect = (event) => {
    const { name, value } = event.target;
    handleChange(event);
    switch(name){
      case "countryid":
        setFilteredStates(
          catStates.filter(
            (state) => state.countryid === parseInt(value)
            )
        );
        setFilteredCities([]);
        setFormEditPlace(prev => ({
          ...prev,
          stateid: '',
          cityid: ''
        }));
        break;
      case "stateid":
        setFilteredCities(
          catCities.filter(
            (city) => city.stateid === parseInt(value)
            )
        );

        setFormEditPlace(prev => ({
          ...prev,
          cityid: ''
        }));
        break;
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSubmitSuccess(false);
  };
    

  // Save selected facilities
  const saveSelectedFacilities = async() => {
    const checkedFacilitiesToSave = Object.keys(checkedFacilities).map(key => ({
      facilityid: Number(key),
      value: checkedFacilities[key]
    }));
    
    const formSaveFacilities = {  
      Facilities: checkedFacilitiesToSave
    };

    try {
      await saveFacilities(id, formSaveFacilities, 'put');
      setMessageSnack(t('places.facilitiesUpdated'));
    } catch (error) {
      console.error("Error updating facilities");
      setMessageSnack(t('places.facilitiesUpdateError'));
      throw error;
    }
  };

  const removePhoto = async (item) => {
    try {
      const response = await removeGalleryImage(id, item.id);
      if (response.status === 200 || response.status === 204) {
        setMessageSnack(t('places.photoRemoved'));
        // Update originalPlace state to reflect removal
        setOriginalPlace(prev => ({
          ...prev,
          gallery: prev.gallery.filter(img => img.id !== item.id)
        }));
      }
    } catch (error) {
      setMessageSnack(t('places.photoRemoveError', { message: error.message }));
      console.error('Error removing photo from gallery:', error);
    }
  };

  // Fetch place data
  useEffect(() => {
    const fetchPlace = async () => {
      if (!id) return;
      setIsLoadingPlace(true);
      try {
        const response = await getPlace(id);
        const placeData = response.data.info;
        
        setFormEditPlace({
          name: placeData.name || '',
          countryid: placeData.Country.id || '',
          stateid: placeData.State.id || '',
          cityid: placeData.City.id || '',
          description: placeData.description || '',
          address: placeData.address || '',
          ispublic: placeData.ispublic || false,
          latitude: placeData.latitude || 24.8091,
          longitude: placeData.longitude || -107.3940
        });
        
        setOriginalPlace(placeData);
        setInitialGallerySnapshot(buildGalleryMetadataSnapshot(placeData.gallery || []));
        
        // Load facilities
        if (placeData.facilities) {
          const facilitiesObj = {};
          catFacilities.forEach(facility => {
            facilitiesObj[facility.id] = 
            placeData.facilities.some(f => f.name === facility.name);
          });
          
          setCheckedFacilities(facilitiesObj);
        }

        // Set filtered states and cities based on place data
        setFilteredStates(
          catStates.filter(
            (state) => state.countryid === placeData.Country.id
          )
        );
        setFilteredCities(
          catCities.filter(
            (city) => city.stateid === placeData.State.id
          )
        );
        
      } catch (err) {
        setErrors(prev => ({
          ...prev,
          place: true
        }));
        console.error("Error getting place info:", err);
      } finally {
        setIsLoadingPlace(false);
      }
    };
    
    fetchPlace();
  }, [id, getPlace]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isLoadingPlace) {
    return (
      <>
        <Skeleton variant="text" width="40%" height={50} sx={{ mx: 'auto', mb: 2 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
          <Skeleton variant="text" width="30%" height={40} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={100} />
          
          <Skeleton variant="text" width="30%" height={40} sx={{ mt: 2 }} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          
          <Skeleton variant="text" width="30%" height={40} sx={{ mt: 2 }} />
          <Skeleton variant="rectangular" height={200} />
          
          <Skeleton variant="text" width="30%" height={40} sx={{ mt: 2 }} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="rectangular" width={100} height={40} />
            ))}
          </Box>
          
          <Skeleton variant="text" width="30%" height={40} sx={{ mt: 2 }} />
          <Skeleton variant="rectangular" height={150} />
          
          <Skeleton variant="rectangular" width={150} height={50} sx={{ mt: 2 }} />
        </Box>
      </>
    );
  }

  return (
    <>
      <Typography variant="h5" 
      align="center" gutterBottom>
        {t('places.editTitle')}
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          width: '100%'
        }}
      >
        <Typography variant="h6" 
        component="h6" gutterBottom 
        align="center">
          {t('places.info')}
        </Typography>

        <Box>
          <Typography component="label" htmlFor="name" sx={{ display: 'block' }}>
            {t('users.name')} *
          </Typography>
          <TextField
            id="name"
            name="name"
            placeholder={t('places.namePlaceholder')}
            variant="standard"
            onChange={handleChange}
            size={isMobile ? 'small' : 'medium'}
            value={formEditPlace.name}
            fullWidth
            required
          />
        </Box>

        <Box>
          <Typography component="label" htmlFor="description" sx={{ display: 'block' }}>
            {t('users.description')}
          </Typography>
          <TextField
            fullWidth
            name="description"
            id="description"
            variant="standard"
            multiline
            minRows={3}
            placeholder={t('places.descriptionPlaceholder')}
            onChange={handleChange}
            value={formEditPlace.description}
          />
        </Box>

        <Typography variant="h6" 
        component="h6" gutterBottom 
        align="center">
          {t('places.locationHeading')}
        </Typography>

        <Box>
          <Typography component="label" htmlFor="address" sx={{ display: 'block' }}>
            {t('places.address')}
          </Typography>
          <TextField
            fullWidth
            name="address"
            id="address"
            variant="standard"
            placeholder={t('places.addressPlaceholder')}
            onChange={handleChange}
            value={formEditPlace.address}
          />
        </Box>
        
        <CountriesSelectList 
          val={formEditPlace.countryid} 
          onChangecall={handleSelect} 
          catCountries={catCountries} 
        />

        {
          formEditPlace.countryid != "0"? (  
            <StateSelect 
              val={formEditPlace.stateid}
              onChangecall={handleSelect}
              catStates={filteredStates}
            />
          ) : <>{t('places.selectCountryFirst')}<br/></>
        }

        {
          formEditPlace.stateid != "0" ? (
            <CitiesSelect 
              val={formEditPlace.cityid}
              onChangecall={handleSelect}
              catCities={filteredCities}
            />
          ) : <>{t('places.selectStateFirst')}<br/></>
        }

        <Typography variant="h6" 
        component="h6" 
        gutterBottom align="center">
          {t('places.mapLocation')}
        </Typography>

        <LocationPicker
          latitude={formEditPlace.latitude}
          longitude={formEditPlace.longitude}
          onChange={(lat, lng) => {
            setFormEditPlace(prev => ({
              ...prev,
              latitude: parseFloat(lat),
              longitude: parseFloat(lng)
            }));
          }}
          zoom={13}
          height={400}
        />
                
        <Typography variant="h6" component="h6" gutterBottom align="left">
          {t('places.facilities')}
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              sm: 'repeat(3, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))'
            },
            gap: 1.5
          }}
        >
          {
            catFacilities?.map((opt) => (
              <FormControlLabel
                key={opt.id}
                sx={{
                  m: 0,
                  p: 1,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  bgcolor: checkedFacilities[opt.id] ? 'action.selected' : 'background.paper',
                  alignItems: 'flex-start'
                }}
                control={
                  <Checkbox
                    name={opt.id}
                    checked={checkedFacilities[opt.id] || false}
                    onChange={facilitiesChange}
                    size="small"
                  />
                }
                label={
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.5,
                      minHeight: 74,
                      minWidth: 72,
                      textAlign: 'center'
                    }}
                  >
                    <FacilityIcon code={opt.code} fontSize="small" />
                    <Typography variant="caption">{opt.name}</Typography>
                  </Box>
                }
              />
            ))
          }
        </Box>

        <GalleryListManager 
          items={originalPlace?.gallery || []} 
          showPlace={false}
          onRemove={removePhoto}
          onItemsChange={(updatedItems) => setOriginalPlace(prev => ({ ...prev, gallery: updatedItems }))}
          enableImageMetadata
          pendingImages={addedImages || []}
          onPendingImagesChange={setAddedImages}
          showUploader
          maxPendingImages={10}
          coverImageId={coverImageId}
          coverImageIndex={coverImageIndex}
          onSetCover={async (idOrIndex, autoSet) => {
            // For pending images, it's always an index (number 0-n)
            // For existing gallery items, it's always an ID (could be number or string from DB)
            // We distinguish by checking if items exist and comparing with gallery
            const hasExistingGallery = originalPlace?.gallery && originalPlace.gallery.length > 0;
            
            if (hasExistingGallery && originalPlace.gallery.some(img => img.id === idOrIndex)) {
              // It's an existing gallery item ID - call API to persist
              setCoverImageId(idOrIndex);
              setCoverImageIndex(null);
              
              try {
                await setCoverImage(id, idOrIndex);
                console.log('Cover image persisted:', idOrIndex);
              } catch (error) {
                console.error('Failed to set cover image:', error);
                setSubmitError(t('places.coverUpdateError'));
              }
            } else {
              // It's a pending image index - will be set on save
              setCoverImageIndex(idOrIndex);
              setCoverImageId(null);
            }
            if (!autoSet) {
              console.log('Cover image set:', idOrIndex);
            }
          }}
        />
        
        <SnackbarNotification
          open={!!submitError}
          onClose={() => setSubmitError('')}
          message={submitError}
          severity="error"
        />
        
        <SnackbarNotification
          open={submitSuccess}
          onClose={handleSnackbarClose}
          message={messageSnack}
          severity="success"
          autoHideDuration={3000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        />
        
        <Button 
          type="submit" 
          disabled={isSubmitting || isUploading}
          variant="text"
          startIcon={<Save/>}
        >
          {t('places.saveChanges')}
        </Button>
      </Box>
    </>
  );
}

export default EditPlace;
