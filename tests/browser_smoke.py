"""Exercise local navigation, historical handoffs, filtering and print in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / 'browser-checks'
    screenshots.mkdir(exist_ok=True)
    data = json.loads((ROOT / 'dist/atlas.json').read_text())
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / 'dist', Path(temporary) / 'hauntatlas')
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/hauntatlas/'
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
                for width in (1280, 390, 320):
                    page = browser.new_page(viewport={'width':width, 'height':900})
                    page.set_default_timeout(6000)
                    errors, requests = [], []
                    page.on('pageerror', lambda e:errors.append(str(e)))
                    page.on('request', lambda req:requests.append(req.url))
                    page.goto(base)
                    page.wait_for_selector('#place')
                    assert 'Lower Fort Garry' in page.inner_text('#place')
                    assert 'gravel' in page.inner_text('#legend')
                    assert page.locator('#pins button').count()==len(data['stories'])
                    assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                    page.screenshot(path=screenshots / f'atlas-{width}.png',full_page=True)
                    assert page.locator('#file-picker option').count()==len(data['stories'])
                    page.press('#hint','Enter')
                    assert '109' in page.inner_text('#tip')
                    page.locator('#leads button').nth(1).press('Enter')
                    assert page.url.endswith('#case=west-point&view=answer')
                    assert '1875' in page.inner_text('#fact') and '1984' in page.inner_text('#distinction')
                    assert '1 / 1' in page.inner_text('#points')
                    page.click('#retry')
                    page.locator('#leads button').first.click()
                    assert '1 / 1' in page.inner_text('#points')
                    page.click('#deep-story')
                    assert 'White sails' in page.inner_text('#title')
                    page.click('#play-file')
                    page.wait_for_selector('#leads button')
                    assert page.url.endswith('#case=west-point&view=play')
                    page.click('#skip-case')
                    remaining={story['id']:story for story in data['stories'] if story['id']!='west-point'}
                    while remaining:
                        story=remaining.pop(page.input_value('#file-picker'))
                        assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                        page.locator('#leads button').first.click()
                        assert page.get_attribute('#archive','href')==story['recordSource'][1]
                        assert page.get_attribute('#folklore','href')==story['storySource'][1]
                        assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                        if not remaining:
                            assert 'Final score' in page.inner_text('#score-note')
                        page.click('#next-file')
                    assert 'Case 1 of' in page.inner_text('#points')
                    for story in data['stories']:
                        page.locator('#pins [data-story="'+story['id']+'"]').click()
                        assert page.inner_text('#title')==story['title']
                        assert page.get_attribute('#story-source','href')==story['storySource'][1]
                        assert page.get_attribute('#record-source','href')==story['recordSource'][1]
                        assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                    page.fill('#search','Banff')
                    page.press('#search','Enter')
                    assert '1888' in page.inner_text('#record')
                    assert page.get_attribute('#permalink','href')=='#banff'
                    page.press('#reveal','Enter')
                    assert 'no written confirmation' in page.inner_text('#answer')
                    page.click('#compare')
                    assert 'Montmorency Falls' in page.inner_text('#comparison')
                    assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                    deep = page.get_attribute('#pairlink','href')
                    assert deep=='#banff/montmorency'
                    page.fill('#search','<script>no matches</script>')
                    assert page.locator('#case').is_hidden()
                    assert 'No matches' in page.inner_text('#count')
                    page.click('#reset')
                    page.select_option('#theme','Lights')
                    page.click('#next')
                    assert 'Halifax Citadel' in page.inner_text('#place')
                    assert all(url.startswith('http://127.0.0.1:') and 'Banff' not in url for url in requests)
                    page.goto(base+deep)
                    page.reload()
                    page.wait_for_selector('#comparison section')
                    assert page.locator('#comparison section').count()==2
                    assert 'Banff Springs' in page.inner_text('#comparison')
                    assert 'La Dame blanche' in page.inner_text('#comparison')
                    page.select_option('#second','signal-hill')
                    assert 'Signal Hill' in page.inner_text('#comparison')
                    page.locator('#comparison button').click()
                    assert 'Signal Hill' in page.inner_text('#place')
                    page.click('#nl-jump')
                    assert page.url.endswith('#newfoundland')
                    assert page.locator('#nl-list article:visible').count()==3
                    assert page.locator('#nl-list a[href^="https://maphub.net/"]').is_visible()
                    assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                    page.locator('#newfoundland').screenshot(path=screenshots / f'guide-{width}.png')
                    page.press('#nl-choices [data-topic=places]','Enter')
                    assert page.url.endswith('#newfoundland/places')
                    page.reload()
                    page.wait_for_selector('#nl-tools')
                    assert page.locator('#nl-list article:visible').count()==5
                    page.fill('#nl-search',"Joe Batt's")
                    assert page.locator('#nl-list article:visible h3').inner_text()=='Central Newfoundland'
                    page.fill('#nl-search','Murray-Bergquist')
                    assert page.locator('#nl-list article:visible h3').inner_text()=='Ghost ships'
                    assert 'Murray' not in page.url and page.locator('#nl-share').is_hidden()
                    page.fill('#nl-search','<script>unmatched</script>')
                    assert 'No match' in page.inner_text('#nl-count')
                    page.click('#nl-choices [data-topic=research]')
                    assert page.locator('#nl-list article:visible').count()==3
                    assert page.get_attribute('#nl-share','href')=='#newfoundland/research'
                    assert page.evaluate('innerWidth>=document.documentElement.scrollWidth')
                    page.click('#nl-share')
                    page.wait_for_function("document.querySelector('#nl-count').textContent.toLowerCase().includes('cop')")
                    page.click('#nl-choices [data-topic=all]')
                    page.click('.nl-story')
                    page.wait_for_function("document.querySelector('#place').textContent.includes('Signal Hill')")
                    assert all(url.startswith('http://127.0.0.1:') for url in requests)
                    page.emulate_media(media='print')
                    assert page.locator('#newfoundland').is_hidden()
                    assert page.locator('#answer').is_visible()
                    assert not errors, errors
                    page.close()
                nojs = browser.new_page(java_script_enabled=False)
                nojs.goto(base)
                assert nojs.locator('#sources li').count()==len(data['stories'])
                assert nojs.locator('#nl-list article:visible').count()==11
                assert nojs.locator('#nl-tools').is_hidden()
                assert nojs.locator('a[href*="archival-finding-aids"]').first.is_visible()
                browser.close()
            print('Passed detective game, map, source links, search, keyboard reveal, pair links, print and mobile.')
        finally:
            server.shutdown()


if __name__=='__main__':
    main()
