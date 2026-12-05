import type {components, operations } from '@/contract/api-contract';

type LoginRequestBody =
    operations['login']['requestBody']['content']['application/json'];

export type LoginRequest = Required<LoginRequestBody>;

export type LoginResponse =
    operations['login']['responses'][200]['content']['*/*'];

type BaseMeResponse = Required<
    Omit<components['schemas']['MeResponse'], 'avatarUrl' | 'coverImageUrl'>
>;

export type CurrentUser = BaseMeResponse & {
    avatarUrl?: string | null;
    coverImageUrl?: string | null;
};