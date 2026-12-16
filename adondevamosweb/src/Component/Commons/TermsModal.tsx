import { useId, type ReactNode } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useTranslation } from 'react-i18next';

type TermsModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
};

function TermsModal({ open, onClose, title, children }: TermsModalProps) {
    const { t } = useTranslation();
    const titleId = useId();

    return (
        <Dialog open={open} onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="sm">
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent dividers>{children}</DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('common.close')}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default TermsModal;
