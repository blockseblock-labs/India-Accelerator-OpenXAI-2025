import { test, expect } from '@playwright/test';

test.describe('Authentication & Redirects', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing sessions before each test
    await page.context().clearCookies();
  });

  test('should redirect to signin when accessing protected route', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/signin?redirectTo=%2Fdashboard');
  });

  test('login page loads and shows intro', async ({ page }) => {
    await page.goto('/signin');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/signin');
    
    await page.getByLabel('Email').fill('invalid@example.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page.getByText('Invalid email or password')).toBeVisible();
  });

  test('successful login redirects to dashboard', async ({ page }) => {
    await page.goto('/signin');
    
    await page.getByLabel('Email').fill(process.env.TEST_USER_EMAIL || 'test@example.com');
    await page.getByLabel('Password').fill(process.env.TEST_USER_PASSWORD || 'password123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL('/dashboard');
  });
});
