import { expect, test, type Page } from '@playwright/test'

const SHOT = 'references/screens'
const errors: string[] = []
async function boot(page: Page) {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Shop the look: BASSLINE/ })).toBeVisible()
  await page.waitForTimeout(1900) // intro
}
const activeName = (page: Page) => page.locator('[aria-live=polite] .cond').nth(1)

test.describe('desktop 1440x900', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('showroom, carousel, grid, detail, shopping, checkout', async ({ page }) => {
    await boot(page)
    await page.screenshot({ path: `${SHOT}/01-space-initial.png` })

    // keyboard + circular indexing
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(1100)
    await expect(page.getByText('09 / 09')).toBeVisible()
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1100)
    await expect(page.getByText('01 / 09')).toBeVisible()

    // mouse drag + rapid interruption
    await page.mouse.move(720, 400); await page.mouse.down(); await page.mouse.move(520, 400, { steps: 8 })
    await page.screenshot({ path: `${SHOT}/02-space-dragging.png` })
    await page.mouse.up(); await page.waitForTimeout(150)
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1500)
    const idxText = await page.getByText(/\d\d \/ 09/).first().textContent()
    expect(idxText).toMatch(/0[1-9] \/ 09/)

    // drag must not select / open a model
    await expect(page.getByRole('complementary')).toHaveCount(0)

    // grid
    await page.getByRole('button', { name: 'grid', exact: true }).click()
    await page.waitForTimeout(450); await page.screenshot({ path: `${SHOT}/03-space-to-grid-midway.png` })
    await page.waitForTimeout(900); await page.screenshot({ path: `${SHOT}/04-grid.png` })

    // open detail from grid
    await page.locator('[data-model="2"]').click()
    await expect(page.getByRole('complementary', { name: /ECHO/ })).toBeVisible()
    await page.waitForTimeout(1800)
    await page.screenshot({ path: `${SHOT}/05-detail-receipt.png` })

    // hotspot -> row highlight
    await page.getByRole('button', { name: /Product 2: Decay/ }).click()
    await expect(page.locator('[data-row="echo-bottom"]')).toHaveClass(/row-on/)
    await page.screenshot({ path: `${SHOT}/06-hotspot.png` })

    // size validation
    await page.getByRole('button', { name: 'Add full look to bag' }).click()
    await expect(page.getByText(/Select a size for 01, 02, 03/)).toBeVisible()
    for (const [id, size] of [['echo-top', 'M'], ['echo-bottom', 'M'], ['echo-shoes', '42']]) await page.locator(`[data-row="${id}"]`).getByRole('radio', { name: size, exact: true }).click()
    await page.getByRole('button', { name: 'Add full look to bag' }).click()
    await expect(page.getByRole('button', { name: /Shopping bag, 3 items/ })).toBeVisible()

    // bag: 10% discount: 34800+14800+12800 = 62400 -> 6240
    await page.getByRole('button', { name: /Shopping bag/ }).click()
    const bag = page.getByRole('dialog', { name: 'Shopping bag' })
    await expect(bag.getByText('$624.00')).toBeVisible(); await expect(bag.getByText('−$62.40')).toBeVisible(); await expect(bag.getByText('$561.60')).toBeVisible()
    await page.screenshot({ path: `${SHOT}/07-bag.png` })
    await bag.getByRole('button', { name: /Increase quantity of Reverb/ }).click()
    await expect(bag.getByText('Full look −10% (echo)')).toBeVisible()

    // persistence
    await page.keyboard.press('Escape')
    await page.reload(); await page.waitForTimeout(500)
    await expect(page.getByRole('button', { name: /Shopping bag, 4 items/ })).toBeVisible()

    // checkout validation + order
    await page.getByRole('button', { name: /Shopping bag/ }).click()
    await page.getByRole('button', { name: /Checkout \(demo\)/ }).click()
    const co = page.getByRole('dialog', { name: 'Checkout' })
    await co.getByRole('button', { name: /^Pay/ }).click()
    await expect(co.getByText('Enter a valid email')).toBeVisible()
    await page.screenshot({ path: `${SHOT}/08-checkout-validation.png` })
    await co.getByLabel('Full name').fill('Test Person'); await co.getByLabel('Email').fill('test@example.com')
    await co.getByLabel('Street address').fill('1 Demo Street'); await co.getByLabel('City').fill('Testville')
    await co.getByLabel('Postal code').fill('12345'); await co.getByLabel('Country').fill('Nowhere')
    await co.getByRole('button', { name: /^Pay/ }).click()
    await expect(co.getByText('Demo order confirmed')).toBeVisible({ timeout: 5000 })
    await page.screenshot({ path: `${SHOT}/09-order-confirmation.png` })
    await co.getByRole('button', { name: 'Back to showroom' }).click()
    await expect(page.getByRole('button', { name: /Shopping bag, 0 items/ })).toBeVisible()
  })

  test('index drawer navigates, detail restores previous mode & position', async ({ page }) => {
    await boot(page)
    await page.getByRole('button', { name: 'Index' }).click()
    await page.screenshot({ path: `${SHOT}/10-index.png` })
    await page.getByRole('dialog', { name: 'Outfit index' }).getByRole('button', { name: /ACID/ }).click(); await page.waitForTimeout(1500)
    await expect(page.getByText('07 / 09')).toBeVisible()
    await page.getByRole('button', { name: /Shop the look: ACID/ }).click(); await page.waitForTimeout(1500)
    await page.keyboard.press('Escape'); await page.waitForTimeout(1300)
    await expect(page.getByText('07 / 09')).toBeVisible()
    await expect(page.getByRole('button', { name: 'space', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('reduced motion and accessible catalog', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await boot(page)
    await page.getByRole('button', { name: 'List' }).click()
    await page.getByRole('dialog', { name: 'Accessible catalog' }).getByRole('button', { name: 'Shop' }).first().click()
    await expect(page.getByRole('complementary', { name: /BASSLINE/ })).toBeVisible()
  })

  test('no console errors', () => { expect(errors, errors.join('\n')).toEqual([]) })
})

for (const vp of [{ w: 375, h: 812 }, { w: 390, h: 844 }, { w: 430, h: 932 }, { w: 768, h: 1024 }, { w: 1280, h: 800 }, { w: 1920, h: 1080 }]) {
  test(`layout ${vp.w}x${vp.h}: no horizontal overflow, detail fits`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h })
    await boot(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `${SHOT}/vp-${vp.w}x${vp.h}-space.png` })
    await page.getByRole('button', { name: /Shop the look: BASSLINE/ }).click(); await page.waitForTimeout(1900)
    await page.screenshot({ path: `${SHOT}/vp-${vp.w}x${vp.h}-detail.png` })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('touch swipe changes outfit on mobile', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage(); await page.goto('/'); await page.waitForTimeout(2200)
  const cdp = await ctx.newCDPSession(page)
  const touch = (type: string, x: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 450 }] })
  await touch('touchStart', 320); for (let x = 320; x > 120; x -= 20) await touch('touchMove', x); await touch('touchEnd', 120)
  await page.waitForTimeout(1300)
  await expect(page.getByText(/0[2-3] \/ 09/).first()).toBeVisible()
  await expect(page.getByRole('complementary')).toHaveCount(0)
  await page.screenshot({ path: `${SHOT}/11-mobile-after-swipe.png` })
  await ctx.close()
})
