import type { JSONContent } from '@tiptap/react';
import { AlertTriangle, ImagePlus, Info } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { Toggle } from '@/components/common/Toggle';
import { useAuth } from '@/context/useAuth';
import { ForumContentEditor } from '@/features/forum/components/ForumContentEditor';
import { ForumPageMessage } from '@/features/forum/components/ForumPageMessage';
import { ForumTopicInput } from '@/features/forum/components/ForumTopicInput';
import {
    buildForumDraftKey,
    clearForumDraft,
    hasForumContentText,
    hasMeaningfulDraft,
    readForumDraft,
    writeForumDraft,
    type ForumPostDraft,
} from '@/features/forum/forum-draft.utils';
import {
    useCreateForumPostMutation,
    useForumPost,
    useUpdateForumPostMutation,
    useUploadForumMediaMutation,
} from '@/features/forum/forum.hooks';
import type { ForumPost } from '@/features/forum/forum.type';
import {
    MAX_FORUM_TITLE_LENGTH,
    parseForumContent,
} from '@/features/forum/forum.utils';
import { getApiErrorMessage, getApiErrorStatus } from '@/lib/api-error';
import { COVER_POSITION_CLASS, readCoverPosition, withCoverPosition, type CoverPosition } from '@/features/forum/forum-image.utils';
import { cn } from '@/lib/utils';

const SAVE_ERROR_MESSAGES: Partial<Record<number, string>> = {
    400: 'Tiêu đề, nội dung hoặc chủ đề chưa hợp lệ. Vui lòng kiểm tra lại.',
    404: 'Bài viết không còn tồn tại.',
    409: 'Bài đã bị gỡ nên không sửa được.',
};

/** U08 — Viết bài mới hoặc sửa bài của mình */
export default function ForumPostEditorPage() {
    const { postId = '' } = useParams<{ postId: string }>();
    const isEdit = postId !== '';
    const postQuery = useForumPost(postId);

    if (!isEdit) return <ForumPostForm />;

    if (postQuery.isPending) {
        return (
            <div
                aria-busy="true"
                className="mx-auto h-96 w-full max-w-5xl animate-pulse px-4 py-6"
            />
        );
    }
    const post = postQuery.data;
    if (postQuery.isError || !post) {
        return (
            <ForumPageMessage
                description={
                    getApiErrorStatus(postQuery.error) === 404
                        ? 'Bài viết đã bị xoá hoặc không tồn tại.'
                        : 'Đã có lỗi khi tải bài viết. Vui lòng thử lại.'
                }
                title="Không mở được bài viết"
            />
        );
    }
    if (!post.mine) {
        return (
            <ForumPageMessage
                description="Chỉ tác giả mới được sửa bài viết này."
                title="Không thể sửa bài"
            />
        );
    }
    if (post.status === 'REMOVED') {
        return (
            <ForumPageMessage
                description="Bài đã bị quản trị viên gỡ nên không sửa được."
                title="Không thể sửa bài"
            />
        );
    }
    // key: tải lại bài thì khởi tạo lại form
    return <ForumPostForm key={post.id} post={post} />;
}

interface ForumPostFormProps {
    /** Có khi sửa bài */
    post?: ForumPost;
}

function ForumPostForm({ post }: ForumPostFormProps) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const contentLabelId = useId();
    const isEdit = Boolean(post);
    const draftKey = buildForumDraftKey(user?.id, post?.id);

    const [title, setTitle] = useState(post?.title ?? '');
    const [topics, setTopics] = useState<string[]>(post?.topics ?? []);
    const [anonymous, setAnonymous] = useState(post?.anonymous ?? false);
    const [editorInitialContent, setEditorInitialContent] =
        useState<JSONContent>(() => parseForumContent(post?.content));
    const [editorVersion, setEditorVersion] = useState(0);
    const [content, setContent] = useState<JSONContent>(editorInitialContent);
    const [hasText, setHasText] = useState(Boolean(post));
    const [submitted, setSubmitted] = useState(false);
    const [cover, setCover] = useState(() => post?.coverMediaId && post.coverImageUrl
        ? { mediaId: post.coverMediaId, url: post.coverImageUrl } : null);
    const [coverError, setCoverError] = useState('');
    const [coverPosition, setCoverPosition] = useState<CoverPosition>(() => readCoverPosition(post?.content));
    const coverInput = useRef<HTMLInputElement>(null);
    const [pendingDraft, setPendingDraft] = useState<ForumPostDraft | null>(
        () => readForumDraft(draftKey)
    );
    const [draftSaved, setDraftSaved] = useState(false);
    const hasEditedRef = useRef(false);

    const createMutation = useCreateForumPostMutation();
    const updateMutation = useUpdateForumPostMutation(post?.id ?? '');
    const mutation = isEdit ? updateMutation : createMutation;
    const mediaUpload = useUploadForumMediaMutation();

    async function uploadCover(file: File) {
        setCoverError('');
        try {
            setCover(await mediaUpload.mutateAsync(file));
            hasEditedRef.current = true;
        } catch {
            setCoverError('Không tải được ảnh bìa. Chọn JPG, PNG hoặc WEBP tối đa 5 MB.');
        }
    }

    useEffect(() => {
        if (!hasEditedRef.current || pendingDraft || mutation.isPending) return;
        const timer = window.setTimeout(() => {
            if (hasMeaningfulDraft({ title, hasText, topics })) {
                const saved = writeForumDraft(draftKey, {
                    title,
                    content: { ...content, attrs: { coverPosition } },
                    topics,
                    anonymous,
                    savedAt: new Date().toISOString(),
                });
                setDraftSaved(saved);
            } else {
                clearForumDraft(draftKey);
                setDraftSaved(false);
            }
        }, 500);
        return () => window.clearTimeout(timer);
    }, [
        anonymous,
        content,
        coverPosition,
        draftKey,
        hasText,
        mutation.isPending,
        pendingDraft,
        title,
        topics,
    ]);

    function restoreDraft() {
        if (!pendingDraft) return;
        hasEditedRef.current = true;
        setTitle(pendingDraft.title);
        setTopics(pendingDraft.topics);
        if (!isEdit) setAnonymous(pendingDraft.anonymous);
        setEditorInitialContent(pendingDraft.content);
        setContent(pendingDraft.content);
        setCoverPosition(readCoverPosition(JSON.stringify(pendingDraft.content)));
        setHasText(hasForumContentText(pendingDraft.content));
        setEditorVersion((v) => v + 1);
        setPendingDraft(null);
        setDraftSaved(true);
    }

    function discardDraft() {
        clearForumDraft(draftKey);
        setPendingDraft(null);
        setDraftSaved(false);
    }

    const trimmedTitle = title.trim();
    const titleError =
        submitted && !trimmedTitle ? 'Vui lòng nhập tiêu đề.' : undefined;
    const contentError =
        submitted && !hasText ? 'Vui lòng nhập nội dung.' : undefined;

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setSubmitted(true);
        if (!trimmedTitle || !hasText || mutation.isPending || mediaUpload.isPending) return;

        const body = {
            title: trimmedTitle,
            content: JSON.stringify(withCoverPosition(content, coverPosition)),
            topics,
            coverMediaId: cover?.mediaId ?? null,
        };
        // Lưu xong mở trang bài để thấy trạng thái chờ duyệt
        const onSuccess = (saved: ForumPost) => {
            clearForumDraft(draftKey);
            navigate(`/forum/${saved.id}`, { replace: true });
        };
        if (post) updateMutation.mutate(body, { onSuccess });
        else createMutation.mutate({ ...body, anonymous }, { onSuccess });
    }

    return (
        <form
            className="mx-auto grid w-full max-w-[1440px] items-start gap-5 px-4 py-4 md:px-8 md:py-6 lg:grid-cols-[minmax(0,1fr)_320px]"
            noValidate
            onSubmit={handleSubmit}
        >
            <Card
                padding="none"
                className="flex flex-col gap-4 p-5 sm:px-7 sm:py-6"
            >
                {pendingDraft && (
                    <Notice
                        tone="info"
                        className="flex-wrap items-center justify-between gap-2"
                    >
                        <span>
                            Tìm thấy bản nháp đã lưu trên thiết bị này.
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                type="button"
                                onClick={restoreDraft}
                            >
                                Khôi phục nháp
                            </Button>
                            <Button
                                size="sm"
                                type="button"
                                variant="secondary"
                                onClick={discardDraft}
                            >
                                Bỏ nháp
                            </Button>
                        </div>
                    </Notice>
                )}
                <div className="relative flex h-[300px] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border-2 border-dashed border-control text-muted">
                    {cover ? <img src={cover.url} alt="Ảnh bìa bài viết" className={cn('absolute inset-0 h-full w-full object-cover', COVER_POSITION_CLASS[coverPosition])} /> : <ImagePlus aria-hidden="true" className="size-6" />}
                    <input ref={coverInput} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Chọn ảnh bìa" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadCover(file); event.target.value = ''; }} />
                    {cover ? <div className="absolute bottom-2 left-2 flex gap-1 rounded-lg bg-surface/90 p-1 shadow-e1">
                        <Button type="button" variant="secondary" size="sm" disabled={mediaUpload.isPending || mutation.isPending} onClick={() => coverInput.current?.click()}>Đổi ảnh bìa</Button>
                        <Button type="button" variant="secondary" size="sm" disabled={mutation.isPending} onClick={() => setCover(null)}>Xóa ảnh bìa</Button>
                    </div> : <Button type="button" variant="secondary" size="sm" disabled={mediaUpload.isPending || mutation.isPending} onClick={() => coverInput.current?.click()}>Thêm ảnh bìa</Button>}
                    {cover && <div role="group" aria-label="Vị trí ảnh bìa" className="absolute right-2 bottom-2 flex gap-1 rounded-lg bg-surface/90 p-1 shadow-e1">
                        {(['top', 'center', 'bottom'] as const).map((position) => <Button key={position} type="button" size="sm" variant={coverPosition === position ? 'primary' : 'secondary'} aria-pressed={coverPosition === position} disabled={mutation.isPending} onClick={() => { setCoverPosition(position); hasEditedRef.current = true; }}>{position === 'top' ? 'Trên' : position === 'center' ? 'Giữa' : 'Dưới'}</Button>)}
                    </div>}
                    {!cover && <span className="text-caption text-faint">Tỉ lệ 2:1 · JPG, PNG, WEBP tối đa 5 MB</span>}
                </div>
                {coverError && <p role="alert" className="text-caption text-neg">{coverError}</p>}
                <div>
                    <label className="sr-only" htmlFor="forum-title">
                        Tiêu đề bài viết
                    </label>
                    <Input
                        aria-describedby={
                            titleError ? 'forum-title-error' : undefined
                        }
                        aria-invalid={Boolean(titleError)}
                        className="h-auto border-0 px-0 py-2 text-[26px] font-bold tracking-tight focus:ring-0"
                        disabled={mutation.isPending || mediaUpload.isPending}
                        id="forum-title"
                        maxLength={MAX_FORUM_TITLE_LENGTH}
                        onChange={(event) => {
                            hasEditedRef.current = true;
                            setTitle(event.target.value);
                        }}
                        placeholder="Tiêu đề bài viết"
                        value={title}
                    />
                    <p className="text-right text-caption text-faint">
                        {title.length}/{MAX_FORUM_TITLE_LENGTH}
                    </p>
                    {titleError && (
                        <p
                            className="text-caption text-neg"
                            id="forum-title-error"
                            role="alert"
                        >
                            {titleError}
                        </p>
                    )}
                </div>
                <div>
                    <p className="sr-only" id={contentLabelId}>
                        Nội dung bài viết
                    </p>
                    <ForumContentEditor
                        key={editorVersion}
                        disabled={mutation.isPending}
                        initialContent={editorInitialContent}
                        labelId={contentLabelId}
                        onChange={(next, nextHasText) => {
                            hasEditedRef.current = true;
                            setContent(next);
                            setHasText(nextHasText);
                        }}
                        onUploadImage={(file) => mediaUpload.mutateAsync(file)}
                    />
                    {contentError && (
                        <p className="mt-1 text-caption text-neg" role="alert">
                            {contentError}
                        </p>
                    )}
                </div>
            </Card>
            <aside className="flex flex-col gap-5">
                <Card>
                    <ForumTopicInput
                        disabled={mutation.isPending}
                        label="Chủ đề"
                        onChange={(nextTopics) => {
                            hasEditedRef.current = true;
                            setTopics(nextTopics);
                        }}
                        topics={topics}
                    />
                </Card>
                <Card className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-section font-semibold text-strong">
                            Đăng ẩn danh
                        </span>
                        <Toggle
                            checked={anonymous}
                            disabled={isEdit || mutation.isPending}
                            label="Đăng ẩn danh"
                            onCheckedChange={(checked) => {
                                hasEditedRef.current = true;
                                setAnonymous(checked);
                            }}
                        />
                    </div>
                    <p className="text-caption text-muted">
                        Tên của bạn được ẩn với mọi thành viên. Trong bài này
                        bạn hiện bằng một biệt danh riêng.
                    </p>
                    <Notice
                        tone="warn"
                        icon={
                            <AlertTriangle
                                aria-hidden="true"
                                className="size-4 shrink-0"
                            />
                        }
                    >
                        Không đổi được sau khi đăng.
                    </Notice>
                </Card>
                <Notice
                    tone="info"
                    icon={
                        <Info aria-hidden="true" className="size-4 shrink-0" />
                    }
                >
                    Bài hiện trên diễn đàn sau khi được duyệt. Sửa bài đã đăng
                    sẽ đưa bài về trạng thái chờ duyệt.
                </Notice>
                {mutation.isError && (
                    <p
                        className="rounded-lg bg-neg-bg px-3 py-2 text-label text-neg"
                        role="alert"
                    >
                        {getApiErrorMessage(
                            mutation.error,
                            SAVE_ERROR_MESSAGES,
                            'Không lưu được bài viết. Vui lòng thử lại.'
                        )}
                    </p>
                )}
                <div className="flex flex-col gap-2">
                    <Button
                        disabled={mutation.isPending || mediaUpload.isPending}
                        size="lg"
                        type="submit"
                    >
                        {mutation.isPending
                            ? 'Đang gửi...'
                            : isEdit
                              ? 'Lưu và gửi duyệt lại'
                              : 'Gửi duyệt'}
                    </Button>
                    <Button
                        onClick={() => navigate(-1)}
                        size="md"
                        type="button"
                        variant="secondary"
                    >
                        Huỷ
                    </Button>
                    <div className="flex items-center justify-center gap-2 text-caption text-faint">
                        <span>
                            {draftSaved
                                ? 'Đã lưu nháp trên thiết bị này'
                                : 'Nháp tự động lưu trên thiết bị này'}
                        </span>
                        {draftSaved && (
                            <button
                                type="button"
                                onClick={discardDraft}
                                className="text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                Xoá nháp
                            </button>
                        )}
                    </div>
                </div>
            </aside>
        </form>
    );
}
