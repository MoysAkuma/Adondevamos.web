import { Box, Skeleton, Stack } from '@mui/material';
import {
    StyledActionsCard,
    StyledContainer,
    StyledHeaderCard,
    StyledHeaderContent,
    StyledSectionCard,
    StyledSectionContent,
    StyledSectionHeader,
} from '../../Css/pixel.styles';

type PageDetailSkeletonProps = {
    sections: ReadonlyArray<{ rows: number; rowHeight: number }>;
    metadataWidths: ReadonlyArray<number>;
};

function PageDetailSkeleton({ sections, metadataWidths }: PageDetailSkeletonProps) {
    return (
        <StyledContainer aria-busy="true">
            <StyledHeaderCard>
                <StyledHeaderContent>
                    <Skeleton variant="text" width="70%" height={56} sx={{ mx: 'auto', mb: 1 }} />
                    <Skeleton variant="text" width="90%" height={24} sx={{ mx: 'auto' }} />
                    <Skeleton variant="text" width="65%" height={24} sx={{ mx: 'auto', mb: 2 }} />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" alignItems="center">
                        {metadataWidths.map((width, index) => (
                            <Skeleton key={index} variant="text" width={width} height={24} />
                        ))}
                    </Stack>
                </StyledHeaderContent>
            </StyledHeaderCard>

            <Box
                sx={{
                    height: { xs: 200, sm: 300 },
                    border: '4px solid #2C2C2C',
                    boxShadow: '8px 8px 0px rgba(0,0,0,0.3)',
                    mb: 3,
                }}
            >
                <Skeleton variant="rectangular" width="100%" height="100%" />
            </Box>

            {sections.map(({ rows, rowHeight }, sectionIndex) => (
                <StyledSectionCard key={sectionIndex}>
                    <StyledSectionHeader>
                        <Skeleton variant="text" width="35%" height={32} />
                    </StyledSectionHeader>
                    <StyledSectionContent>
                        <Stack spacing={1}>
                            {Array.from({ length: rows }, (_, index) => (
                                <Skeleton key={index} variant="rounded" height={rowHeight} />
                            ))}
                        </Stack>
                    </StyledSectionContent>
                </StyledSectionCard>
            ))}

            <StyledActionsCard>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
                    {[0, 1, 2].map((item) => (
                        <Skeleton key={item} variant="rounded" width={48} height={48} />
                    ))}
                </Box>
            </StyledActionsCard>
        </StyledContainer>
    );
}

export default PageDetailSkeleton;
