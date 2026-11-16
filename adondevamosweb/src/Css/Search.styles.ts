/**
 * Search.styles.ts
 * Styles for the Search page (trips and places results).
 * Shared 8-bit building blocks come from './pixel.styles'.
 */

import type { SxProps, Theme } from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  PixelTypography,
  StyledContainer as BaseStyledContainer,
  StyledContentCard,
  StyledHeaderCard,
  StyledHeaderContent,
  StyledSectionCard,
  StyledSectionContent,
  StyledSectionHeader,
} from './pixel.styles';

export {
  PixelTypography,
  StyledHeaderCard,
  StyledHeaderContent,
  StyledSectionContent as StyledFiltersContent,
  StyledSectionContent as StyledResultsContent,
  StyledSectionHeader as StyledFiltersHeader,
  StyledContentCard as StyledResultsCard,
};

// ─── Layout ──────────────────────────────────────────────────────────────────

/** Search page container, wider than the shared 800px default. */
export const StyledContainer = styled(BaseStyledContainer)({
  maxWidth: '900px',
});

/** Filters card, same 8-bit section card with a green background. */
export const StyledFiltersCard = styled(StyledSectionCard)({
  backgroundColor: '#52B788',
});

// ─── Shared sx ───────────────────────────────────────────────────────────────

export const searchHeaderTitleSx: SxProps<Theme> = {
  fontSize: { xs: '1.2rem', sm: '1.5rem' },
  color: '#FFFFFF',
  mb: 1,
  lineHeight: 1.4,
};

export const searchFilterTitleSx: SxProps<Theme> = {
  fontSize: { xs: '0.7rem', sm: '0.8rem' },
  color: '#FFFFFF',
};

export const searchResultsGridSx: SxProps<Theme> = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: 2,
};

export const searchAlertSx: SxProps<Theme> = {
  width: '100%',
};
