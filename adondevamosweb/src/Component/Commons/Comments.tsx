import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import ReplyIcon from '@mui/icons-material/Reply';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import useApi from '../../hooks/useApi';
import config from '../../Resources/config';
import {
    CommentAlert,
    CommentAuthor,
    CommentBody,
    CommentForm,
    CommentItem,
    CommentsCard,
    CommentsContent,
    CommentsHeader,
    CommentsTitle,
    CommentLoading,
    CommentTextField,
    CommentTitle,
    PixelButton,
    ReplyingText,
} from '../../Css/Comments.styles';

type Comment = {
    id: string;
    user_tag: string | null;
    title: string;
    body: string;
    answered_to: string | null;
};

type CommentsProps = {
    entity: 'Trips' | 'Places';
    entityId: string;
};

function Comments({ entity, entityId }: CommentsProps) {
    const { isLogged } = useAuth();
    const { t } = useTranslation();
    const { get, post } = useApi(true);
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [submitError, setSubmitError] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [replyTo, setReplyTo] = useState<Comment | null>(null);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const url = `${config.api.baseUrl}${config.api.endpoints[entity]}/${entityId}/Comments`;

    const loadComments = useCallback(async () => {
        const result = await get(url);
        if (!result.success || !Array.isArray(result.data?.info)) {
            throw new Error('Failed to load comments');
        }
        return result.data.info as Comment[];
    }, [get, url]);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setLoadError(false);
        loadComments()
            .then((data) => { if (active) setComments(data); })
            .catch(() => { if (active) setLoadError(true); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [loadComments]);

    const openForm = (parent: Comment | null) => {
        setReplyTo(parent);
        setTitle('');
        setBody('');
        setSubmitError(false);
        setFormOpen(true);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedTitle = title.trim();
        const trimmedBody = body.trim();
        if (trimmedTitle.length < 3 || !trimmedBody || saving) return;
        setSaving(true);
        setSubmitError(false);
        const result = await post(url, {
            title: trimmedTitle,
            body: trimmedBody,
            ...(replyTo ? { answer_to: replyTo.id } : {})
        });
        if (!result.success) {
            setSubmitError(true);
            setSaving(false);
            return;
        }
        setFormOpen(false);
        setReplyTo(null);
        setTitle('');
        setBody('');
        try {
            setComments(await loadComments());
            setLoadError(false);
        } catch {
            setLoadError(true);
        } finally {
            setSaving(false);
        }
    };

    return (
        <CommentsCard>
            <CommentsHeader>
                <CommentsTitle as="h2" variant="h5">{t('comments.heading')}</CommentsTitle>
            </CommentsHeader>
            <CommentsContent>
                <Stack spacing={2}>
                {isLogged && !formOpen && (
                    <PixelButton onClick={() => openForm(null)} disabled={saving}>
                        {t('comments.add')}
                    </PixelButton>
                )}
                {formOpen && (
                    <CommentForm component="form" onSubmit={handleSubmit}>
                        <Stack spacing={2}>
                            {replyTo && <ReplyingText>{t('comments.replyingTo', { title: replyTo.title })}</ReplyingText>}
                            <CommentTextField label={t('comments.title')} value={title} onChange={(event) => setTitle(event.target.value)}
                                required fullWidth inputProps={{ minLength: 3, maxLength: 100 }} />
                            <CommentTextField label={t('comments.body')} value={body} onChange={(event) => setBody(event.target.value)}
                                required fullWidth multiline minRows={3} inputProps={{ maxLength: 500 }} />
                            {submitError && <CommentAlert severity="error">{t('comments.saveError')}</CommentAlert>}
                            <Stack direction="row" spacing={1}>
                                <PixelButton type="submit" disabled={saving || title.trim().length < 3 || !body.trim()}>
                                    {saving ? t('comments.saving') : t('comments.submit')}
                                </PixelButton>
                                <PixelButton onClick={() => setFormOpen(false)} disabled={saving}>{t('comments.cancel')}</PixelButton>
                            </Stack>
                        </Stack>
                    </CommentForm>
                )}
                {loading && <CommentLoading size={24} aria-label={t('comments.loading')} />}
                {loadError && <CommentAlert severity="error">{t('comments.loadError')}</CommentAlert>}
                {!loading && !loadError && comments.length === 0 && <Typography>{t('comments.empty')}</Typography>}
                {comments.map((comment) => {
                    const parent = comments.find((item) => item.id === comment.answered_to);
                    const isReply = Boolean(comment.answered_to);
                    return (
                        <Box key={comment.id}>
                            <CommentItem isReply={isReply}>
                                {isReply && (
                                    <ReplyingText variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <ReplyIcon fontSize="small" aria-hidden="true" />
                                        {parent ? t('comments.replyingTo', { title: parent.title }) : t('comments.replyLabel')}
                                    </ReplyingText>
                                )}
                                <CommentTitle variant="subtitle1">{comment.title}</CommentTitle>
                                <CommentAuthor variant="caption">{comment.user_tag || t('comments.unknownAuthor')}</CommentAuthor>
                                <CommentBody>{comment.body}</CommentBody>
                                {isLogged && <PixelButton size="small" onClick={() => openForm(comment)} disabled={saving}>{t('comments.reply')}</PixelButton>}
                            </CommentItem>
                        </Box>
                    );
                })}
                </Stack>
            </CommentsContent>
        </CommentsCard>
    );
}

export default Comments;
