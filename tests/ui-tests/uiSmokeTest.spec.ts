import {test, expect} from '@playwright/test';


test('Create a new article', async ({page}) => {
 await page.goto('/');
 await page.getByRole('link', {name: 'Sign in'}).click();   
    await page.getByPlaceholder('Email').fill('kz@test.com');
    await page.getByPlaceholder('Password').fill('tktest');
    await page.getByRole('button', {name: 'Sign in'}).click();
    await page.getByRole('link', {name: 'New Article'}).click();
    await page.getByPlaceholder('Article Title').fill('Test Article');
    await page.getByPlaceholder('What\'s this article about?').fill('This is a new article.');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Content of the new article.');
    await page.getByPlaceholder('Enter tags').fill('tag1, tag2');
    await page.getByRole('button', {name: 'Publish Article'}).click();

    await expect(page.getByRole('heading', {name: 'Test Article'})).toBeVisible();

    await page.getByText('Home').first().click();
    await page.getByText('Global Feed').click();

    await page.getByRole('link', {name: 'Test Article'}).click();
    await page.getByRole('button', {name: 'Delete Article'}).first().click();
    await page.getByText('Global Feed').click();
    await expect(page.getByRole('heading', {name: 'Test Article'})).not.toBeVisible();
});