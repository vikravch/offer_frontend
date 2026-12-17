import { expect, test } from '@playwright/test'

test('opens the new application route from the dashboard', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Application Overview' })).toBeVisible()
  await expect(page).toHaveTitle('Application Overview | CareerCanvas')

  await page.getByRole('link', { name: 'Add Job' }).click()
  await expect(page).toHaveURL(/\/applications\/new$/)
  await expect(page.getByRole('heading', { name: 'Add New Application' })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
})

test('keeps a nested route working after a refresh', async ({ page }) => {
  const response = await page.goto('/applications/app_123/edit')
  expect(response?.ok()).toBe(true)
  await expect(page.getByRole('heading', { name: 'Edit application' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Edit application' })).toBeVisible()
})

test('supports keyboard access without horizontal overflow', async ({ page }) => {
  await page.goto('/')
  const skipLink = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skipLink).toBeAttached()

  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)
})
