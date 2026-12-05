import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'
import router from '@/router'

vi.mock('@/views/HomePage.vue', () => ({ default: { template: '<div />' } }))
vi.mock('@/views/LoginPage.vue', () => ({ default: { template: '<div />' } }))
vi.mock('@/views/AdminPage.vue', () => ({ default: { template: '<div />' } }))
vi.mock('@/views/AboutPage.vue', () => ({ default: { template: '<div />' } }))

// The guards must read the roles from the security store: initialState gives the
// store its own state object, so a guard reading the raw state module sees other roles.
function loginAs(roles: string[]) {
  setActivePinia(
    createTestingPinia({ initialState: { security: { me: { roles } } }, createSpy: vi.fn })
  )
}

describe('router guards', () => {
  beforeEach(async () => {
    loginAs(['ROLE_ANONYMOUS'])
    await router.push({ name: 'about' })
  })

  it('lets an admin into /admin', async () => {
    loginAs(['ROLE_ADMIN'])
    await router.push({ name: 'admin' })
    expect(router.currentRoute.value.name).toBe('admin')
  })

  it('sends a non-admin from /admin to home', async () => {
    await router.push({ name: 'admin' })
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('sends an admin from /login to /admin', async () => {
    loginAs(['ROLE_ADMIN'])
    await router.push({ name: 'login' })
    expect(router.currentRoute.value.name).toBe('admin')
  })

  it('lets a non-admin into /login', async () => {
    await router.push({ name: 'login' })
    expect(router.currentRoute.value.name).toBe('login')
  })
})
