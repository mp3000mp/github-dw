import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

// Architecture rules: each message gives the rule and its why. An override replaces
// the whole rule, so each exception below re-declares the list without the pattern it allows.
const storeState = {
    group: ['@/stores/*/state', './state'],
    message: 'Read a store state through its Pinia store (useXxxStore()): the raw object is only its initial value.',
}
const apiClient = {
    group: ['@/helpers/apiClient'],
    message: 'Call the API through @/helpers/apiRegistry.',
}
const parentRelative = {
    group: ['../*'],
    message: 'Import from a parent folder with the @/ alias.',
}
const restrictImports = (...patterns: object[]) => ({
    'no-restricted-imports': ['error', { patterns }],
})

export default defineConfigWithVueTs(
    {
        name: 'app/files-to-lint',
        files: ['**/*.{ts,mts,tsx,vue}'],
    },
    {
        name: 'app/files-to-ignore',
        ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
    },
    pluginVue.configs['flat/essential'],
    vueTsConfigs.recommended,
    skipFormatting,
    {
        rules: {
            '@typescript-eslint/no-unused-expressions': ['error', { allowTernary: true }],
            ...restrictImports(storeState, apiClient, parentRelative),
        },
    },
    {
        name: 'app/store-owns-its-state',
        files: ['src/stores/*/index.ts'],
        rules: restrictImports(apiClient, parentRelative),
    },
    {
        name: 'app/api-client-users',
        files: ['src/helpers/apiRegistry.ts', 'src/**/__tests__/**'],
        rules: restrictImports(storeState, parentRelative),
    },
)
