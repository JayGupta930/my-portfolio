import { chromium } from "file:///C:/Users/JAY%20GUPTA/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs";
import assert from 'node:assert/strict';

const browser=await chromium.launch({headless:true});
for(const width of [320,768,1440]){
 const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'}); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5180/projects');
 await page.locator('[data-project]').first().waitFor();
 assert.equal(await page.locator('[data-project]').count(),17);
 const projects = await page.evaluate(async () => (await import('/src/components/Projects/projectData.js')).projects);
 for (const card of await page.locator('[data-project]').all()) { await card.scrollIntoViewIfNeeded(); }
 await page.waitForFunction(() => [...document.querySelectorAll('[data-project] img')].length === 17 && [...document.querySelectorAll('[data-project] img')].every(img => img.complete && img.naturalWidth > 0));
 for(const project of projects){const card=page.locator(`[data-project="${project.id}"]`);await card.scrollIntoViewIfNeeded();const link=card.getByRole('link',{name:project.technologies.includes('Figma')?'View in Figma':'Live Demo'});assert.equal(await link.getAttribute('href'),project.liveUrl);assert.equal(await link.getAttribute('target'),'_blank');assert.equal(await link.getAttribute('rel'),'noopener noreferrer');}
 for(const mode of ['list','stack','grid']){await page.getByRole('button',{name:`Switch to ${mode} layout`}).click();await page.waitForTimeout(400);assert(await page.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),`${width} ${mode} overflow`);}
 await page.locator('[data-project="weebster"]').getByRole('button',{name:'Weebster',exact:true}).click();await page.locator('dialog[open]').waitFor();assert.equal(await page.locator('dialog').getByRole('link',{name:'Live Demo'}).getAttribute('href'),projects[0].liveUrl);await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').count(),0);
 await page.locator('#work').screenshot({path:`.ecommerce-qa/projects-${width}.png`});
 console.log(JSON.stringify({width,errors,missingPreviews:await page.locator('.project-image-missing').count()}));assert.equal(errors.length,0);
 await page.goto('http://127.0.0.1:5180/ecommerce');await page.locator('.ec-project-feature').first().waitFor();assert.equal(await page.locator('.ec-project-feature').count(),3);assert(await page.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));await page.close();
}
await browser.close();

