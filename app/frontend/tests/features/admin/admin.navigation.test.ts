import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    adminNavigationItems,
    isAdminNavItemActive,
} from '@/features/admin/admin.navigation';

test('distinguishes pending documents from the general document list and taxonomy', () => {
    const pending = adminNavigationItems.find(
        (item) => item.label === 'Tài liệu chờ duyệt'
    )!;
    const list = adminNavigationItems.find(
        (item) => item.label === 'Danh sách tài liệu'
    )!;
    const taxonomy = adminNavigationItems.find(
        (item) => item.label === 'Collections & tags'
    )!;
    const filtered = {
        pathname: '/admin/documents/list',
        search: '?status=PENDING_REVIEW',
    };
    const all = { pathname: '/admin/documents/list', search: '' };
    assert.equal(isAdminNavItemActive(pending, filtered), true);
    assert.equal(isAdminNavItemActive(list, filtered), false);
    assert.equal(isAdminNavItemActive(list, all), true);
    assert.equal(isAdminNavItemActive(pending, all), false);
    assert.equal(
        isAdminNavItemActive(taxonomy, {
            pathname: '/admin/documents/abc',
            search: '',
        }),
        false
    );
});
