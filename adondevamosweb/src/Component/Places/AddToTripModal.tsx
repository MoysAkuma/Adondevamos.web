import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import {
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    TextField,
    CircularProgress,
    Alert,
    Box,
    Stack,
} from "@mui/material";
import { useTripsByOwnerApi } from "../../hooks/Trips/useTripsByOwnerApi";
import { useTripDetailsApi } from "../../hooks/Trips/useTripDetailsApi";
import {
    PixelModalDialog,
    PixelModalSelect,
    PixelModalTypography,
    modalActionsSx,
    modalAlertSx,
    modalCancelBtnSx,
    modalContentSx,
    modalFieldSx,
    modalInfoAlertSx,
    modalInputLabelSx,
    modalLoaderSx,
    modalMenuItemSx,
    modalPrimaryBtnSx,
    modalTitleRootSx,
    modalTitleTextSx,
} from "../../Css/Modals/modal.styles";

interface Trip {
    id: number | string;
    name: string;
    initialdate?: string;
    finaldate?: string;
}

interface AddToTripModalProps {
    open: boolean;
    onClose: () => void;
    placeId: string | number;
    userId: string | number;
    onSuccess?: (message: string) => void;
    onError?: (message: string) => void;
}

function AddToTripModal({ open, onClose, placeId, userId, onSuccess, onError }: AddToTripModalProps) {
    const { t } = useTranslation();
    const { getTripsByOwner } = useTripsByOwnerApi();
    const { saveItinerary } = useTripDetailsApi();

    const [trips, setTrips] = useState<Trip[]>([]);
    const [loadingTrips, setLoadingTrips] = useState(false);
    const [tripsError, setTripsError] = useState(false);

    const [selectedTripId, setSelectedTripId] = useState<string | number>("");
    const [initialDate, setInitialDate] = useState("");
    const [finalDate, setFinalDate] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;

        setLoadingTrips(true);
        setTripsError(false);
        setSelectedTripId("");
        setInitialDate("");
        setFinalDate("");

        getTripsByOwner(userId, 1, 50, {
            action: "additinerary",
            placeIds: [placeId],
        })
            .then((res) => {
                setTrips(res.data.info || []);
            })
            .catch(() => {
                setTripsError(true);
            })
            .finally(() => setLoadingTrips(false));
    }, [open, userId, getTripsByOwner]);

    const handleSubmit = async () => {
        if (!selectedTripId || !initialDate || !finalDate) return;
        setSubmitting(true);
        try {
            await saveItinerary(
                selectedTripId,
                { Itinerary: [{ placeid: placeId, initialdate: initialDate, finaldate: finalDate }] },
                "post"
            );
            onSuccess?.(t('places.addToTripSuccess'));
            onClose();
        } catch {
            onError?.(t('places.addToTripError'));
        } finally {
            setSubmitting(false);
        }
    };

    const isValid =
        !!selectedTripId &&
        !!initialDate &&
        !!finalDate &&
        new Date(finalDate) >= new Date(initialDate);

    return (
        <PixelModalDialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={modalTitleRootSx}>
                <PixelModalTypography variant="h6" sx={modalTitleTextSx}>
                    {t('places.addToTrip')}
                </PixelModalTypography>
            </DialogTitle>

            <DialogContent sx={modalContentSx}>
                {loadingTrips ? (
                    <Box sx={modalLoaderSx}>
                        <CircularProgress />
                    </Box>
                ) : tripsError ? (
                    <Alert severity="error" sx={modalAlertSx}>
                        {t('places.loadTripsError')}
                    </Alert>
                ) : trips.length === 0 ? (
                    <Alert severity="info" sx={modalInfoAlertSx}>
                        {t('places.noTrips')}
                    </Alert>
                ) : (
                    <Stack spacing={3}>
                        <FormControl fullWidth>
                            <InputLabel sx={modalInputLabelSx}>
                                {t('trips.tripName')}
                            </InputLabel>
                            <PixelModalSelect
                                value={selectedTripId}
                                label={t('trips.tripName')}
                                onChange={(e) => setSelectedTripId(e.target.value as string | number)}
                            >
                                {trips.map((trip) => (
                                    <MenuItem key={trip.id} value={trip.id} sx={modalMenuItemSx}>
                                        {trip.name}
                                    </MenuItem>
                                ))}
                            </PixelModalSelect>
                        </FormControl>

                        <TextField
                            label={t('trips.initialDate')}
                            type="date"
                            value={initialDate}
                            onChange={(e) => setInitialDate(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            sx={modalFieldSx}
                        />

                        <TextField
                            label={t('trips.finalDate')}
                            type="date"
                            value={finalDate}
                            onChange={(e) => setFinalDate(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ min: initialDate }}
                            sx={modalFieldSx}
                        />
                    </Stack>
                )}
            </DialogContent>

            <DialogActions sx={modalActionsSx}>
                <Button
                    onClick={onClose}
                    disabled={submitting}
                    sx={modalCancelBtnSx}
                >
                    {t('common.cancel')}
                </Button>
                <Button
                    onClick={handleSubmit}
                    disabled={!isValid || submitting}
                    sx={modalPrimaryBtnSx}
                >
                    {submitting ? (
                        <CircularProgress size={14} sx={{ color: "#fff" }} />
                    ) : (
                        t('places.addToTrip')
                    )}
                </Button>
            </DialogActions>
        </PixelModalDialog>
    );
}

export default AddToTripModal;
