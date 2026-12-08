import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import LoginPage from '@/features/auth/pages/LoginPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage';
import VerifyEmailPage from '@/features/auth/pages/VerifyEmailPage';
import ConfirmEmailChangePage from '@/features/auth/pages/ConfirmEmailChangePage';
import HomePage from '@/features/dashboard/pages/HomePage';
import NotFound from '@/pages/NotFound';
import NotificationsPage from '@/features/notification/pages/NotificationsPage';
import { GuestOnly } from '@/routes/GuestOnly';
import { LandingRoute } from '@/routes/LandingRoute';
import { LEGACY_REDIRECTS } from '@/routes/route-guards';
import { useAuth } from '@/context/useAuth';
import ServerListPage from '@/features/server/pages/ServerListPage';
import InviteJoinPage from '@/features/server/pages/InviteJoinPage';
import ServerDetailPage from '@/features/server/pages/ServerDetailPage';
import CallRoomPage from '@/features/call/pages/CallRoomPage';
import ForumFeedPage from '@/features/forum/pages/ForumFeedPage';
import ForumPostPage from '@/features/forum/pages/ForumPostPage';
import ForumPostEditorPage from '@/features/forum/pages/ForumPostEditorPage';
import AuthGuard from '@/components/AuthGuard';
import { AuthGuardLayout } from '@/components/layout/AuthGuardLayout';
import { AppShell } from '@/components/layout/AppShell';
import SettingsPage from '@/features/profile/pages/SettingsPage';
import { AdminNotificationForm } from '@/features/admin/components/AdminNotificationForm';
import { AdminLayout } from '@/features/admin/components/AdminLayout';
import AdminOverviewPage from '@/features/admin/pages/AdminOverviewPage';
import AdminAccountsPage from '@/features/admin/pages/AdminAccountsPage';
import AdminReportsPage from '@/features/admin/pages/AdminReportsPage';
import AdminServersPage from '@/features/admin/pages/AdminServersPage';
import AdminDocumentsPage from '@/features/admin/pages/AdminDocumentsPage';
import AdminDocumentReviewPage from '@/features/admin/pages/AdminDocumentReviewPage';
import AdminDocumentListPage from '@/features/admin/pages/AdminDocumentListPage';
import AdminForumModerationPage from '@/features/admin/pages/AdminForumModerationPage';
import CollectionDetailPage from '@/features/documents/pages/CollectionDetailPage';
import DocumentsPage from '@/features/documents/pages/DocumentsPage';
import DocumentUploadPage from '@/features/documents/pages/DocumentUploadPage';
import PublicDocumentDetailPage from '@/features/documents/pages/PublicDocumentDetailPage';
import AdminSettingsPage from '@/features/admin/pages/AdminSettingsPage';

export function AppRouteTree() {
    const { user } = useAuth();
    return (
        <Routes>
            <Route element={<AuthGuardLayout />}>
                <Route
                    path="/"
                    element={
                        <GuestOnly>
                            <LandingRoute />
                        </GuestOnly>
                    }
                />

                {/* ===== Các trang KHÔNG có Sidebar/Header ===== */}
                <Route
                    path="/login"
                    element={
                        <GuestOnly>
                            <LoginPage />
                        </GuestOnly>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <GuestOnly>
                            <RegisterPage />
                        </GuestOnly>
                    }
                />
                <Route
                    path="/forgot-password"
                    element={
                        <GuestOnly>
                            <ForgotPasswordPage />
                        </GuestOnly>
                    }
                />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verify-register" element={<VerifyEmailPage />} />
                <Route
                    path="/confirm-email-change"
                    element={<ConfirmEmailChangePage />}
                />

                {/* Trang tham gia server bằng link mời: cần đăng nhập nhưng không dùng MainLayout */}
                <Route
                    path="/invite/:token"
                    element={
                        <AuthGuard>
                            <InviteJoinPage />
                        </AuthGuard>
                    }
                />

                <Route
                    path="/servers/:serverId/call"
                    element={
                        <AuthGuard>
                            <CallRoomPage />
                        </AuthGuard>
                    }
                />

                {/* Các trang sử dụng shell chung */}
                <Route
                    element={
                        <AuthGuard>
                            <AppShell />
                        </AuthGuard>
                    }
                >
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/servers" element={<ServerListPage />} />

                    <Route
                        path="/servers/:serverId"
                        element={<ServerDetailPage />}
                    />
                    <Route path="/documents" element={<DocumentsPage />} />
                    <Route
                        path="/documents/upload"
                        element={<DocumentUploadPage />}
                    />
                    <Route
                        path="/documents/:slug"
                        element={<PublicDocumentDetailPage />}
                    />
                    <Route
                        path="/documents/collections/:slug"
                        element={<CollectionDetailPage />}
                    />
                    <Route path="/forum" element={<ForumFeedPage />} />
                    <Route
                        path="/forum/new"
                        element={<ForumPostEditorPage />}
                    />
                    <Route path="/forum/:postId" element={<ForumPostPage />} />
                    <Route
                        path="/forum/:postId/edit"
                        element={<ForumPostEditorPage />}
                    />
                    <Route
                        path="/notifications"
                        element={<NotificationsPage />}
                    />
                </Route>

                {/* ===== Khu vực quản trị: chỉ ADMIN, dùng AdminLayout riêng ===== */}
                <Route
                    path="/admin"
                    element={
                        <AuthGuard>
                            <AdminLayout />
                        </AuthGuard>
                    }
                >
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="accounts" element={<AdminAccountsPage />} />
                    <Route path="servers" element={<AdminServersPage />} />
                    <Route path="documents" element={<AdminDocumentsPage />} />
                    <Route
                        path="documents/list"
                        element={<AdminDocumentListPage />}
                    />
                    <Route
                        path="documents/:documentId"
                        element={<AdminDocumentReviewPage />}
                    />
                    <Route
                        path="forum"
                        element={<AdminForumModerationPage />}
                    />
                    <Route path="reports" element={<AdminReportsPage />} />
                    <Route
                        path="notifications"
                        element={<AdminNotificationForm />}
                    />
                    <Route
                        path="settings"
                        element={<AdminSettingsPage />}
                    />
                </Route>

                {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
                    <Route
                        key={from}
                        path={from}
                        element={<Navigate to={to} replace />}
                    />
                ))}
                {user ? (
                    <Route element={<AppShell />}>
                        <Route path="*" element={<NotFound />} />
                    </Route>
                ) : (
                    <Route path="*" element={<NotFound />} />
                )}
            </Route>
        </Routes>
    );
}

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <AppRouteTree />
        </BrowserRouter>
    );
}
