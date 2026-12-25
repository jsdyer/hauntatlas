# Haunt Atlas

[Explore Canada’s ghost stories](https://coolcode.ca/hauntatlas/) · [Compare two brides in white](https://coolcode.ca/hauntatlas/#banff/montmorency)

<!-- coolcode:guide -->
Play detective at West Point Lighthouse. Follow the flaming sails and decide what happened in 1875. Open the lighthouse history, then compare the tale with the phantom ship of Chaleur Bay. In the Newfoundland and Labrador guide, look for the gap between the year a soldier meets a ghost and the year his story appeared in print.
<!-- /coolcode:guide -->

## Play detective

[Open the first case](https://coolcode.ca/hauntatlas/#case=west-point&view=play). Pick one of three details, light the lantern for a clue or skip to the next case. Try the cases in sequence or jump to a place. Each answer links to the source of the story and the historical record. Use Story & map to read the longer account and compare places.

Copy link sends the exact question or [answer](https://coolcode.ca/hauntatlas/#case=west-point&view=answer) you’re looking at. Only your first guess on each case counts. Opening an answer from a link adds no points. Finish all eleven to see the final score. Play again or reload to clear your guesses, which stay in memory on this page.

## Reading a story

Choose a map label or use the place menu. Search matches towns, regions, names, account text and historical details. Use a two-letter province or territory code on its own to select that region. The arrows step through the filtered list. Check the evidence reveals a reading of the sources and a limit on what they can support.

Compare starts with a related account. Pick any other story for the second column. Copy story link shares the first story only. Link to this pair opens the two stories together. For example, [these two accounts of lights](https://coolcode.ca/hauntatlas/#halifax/st-louis) use a recorded interview and a stamp booklet. Printing includes the explanation, source URLs and any open comparison.

## Sources and scope

The selection reviewed 18 December 2026 covers one place in each Canadian province and one in Yukon. The [source directory](https://coolcode.ca/hauntatlas/#sources) is available without JavaScript. The [editorial data](web/atlas.json) pair a telling and a dated record for each entry. A historic place, event, interview or piece of writing can be verified separately from what a narrator says happened. Some reports describe death or loss. The selection cannot be used to measure how common a story or experience is.

- [Parks Canada’s Three-step Ghost](https://parks.canada.ca/lhn-nhs/mb/fortgarry/culture/blog/effrayante-spooky) mentions the blacksmith’s bedroom. In the [self-guided tour](https://parks.canada.ca/lhn-nhs/mb/fortgarry/activ/interpretation/autoguide-selfguided), see stop 13 for the residence and stop 6 for the workshop.
- For the [Banff Springs bride](https://www.fairmont.com/en/hotels/banff/fairmont-banff-springs/ghost-stories.html), the hotel discusses the lack of written confirmation. The [city of Québec](https://www.ville.quebec.qc.ca/citoyens/patrimoine/quartiers/montmorency/interet/chute-de-la-dame-blanche.aspx) describes both a legend and groundwater emerging at a cliff. See Canadian Military Heritage, volume II, page 34, for the separate account of the 1759 attack.
- For Signal Hill, read Edward Saunig’s story in the April 1950 Atlantic Guardian, printed pages 62–63 and 70. In [Memorial University’s scan](https://dai.mun.ca/pdfs/guardian/AG_V07N04.pdf#page=64), the viewer pages are 64–65 and 72. The narrator sets the story in March 1944. The 1950 date refers to publication. PDF pages in the atlas use viewer numbering.
- The map marks approximate areas with editorial dots. The St. Louis dot indicates the village. The former rail corridor is private. The bay marker uses the Bathurst area. Regional labels are offset from dots for readability. The lighthouse illustration is decorative. This atlas offers no directions to investigate private property.

## Newfoundland and Labrador guide

[Legends](https://coolcode.ca/hauntatlas/#newfoundland) connects the Signal Hill entry with a printed source and links to [Ghost Ships of Newfoundland and Labrador](https://maphub.net/KarinMB/ghost-ships-of-newfoundland-and-labrador). [Memorial’s account of Karin Murray-Bergquist’s project](https://www.mun.ca/munfla/students/student-assistant-projects/) explains how it began. A pin on that map represents a documented tradition. It cannot establish that a ship appeared.

Choose [Communities](https://coolcode.ca/hauntatlas/#newfoundland/places) to browse regional collections in Memorial’s Digital Archives Initiative. Look for Bay Roberts in the Avalon inventory and the [geographic finding aids](https://www.mun.ca/munfla/collection/archival-finding-aids/). Try [Research guides](https://coolcode.ca/hauntatlas/#newfoundland/research) to check terms and locate [folklore theses](https://www.mun.ca/munfla/collection/theses-finding-aids/). Search matches the text of these short guides only. The entire guide works as a set of links without JavaScript.

The guide points to the publishers’ pages. It contains no catalogue export, map pins, transcripts or recordings. Check [MUNFLA’s collection page](https://www.mun.ca/munfla/collection/) for access information. Ask the archive and relevant rights holders about reuse and respect community protocols.

## Privacy

Search and comparisons run in the browser. Story and guide links share only public IDs and section names. Typed queries stay out of the address. The app saves no search history or location and never requests device coordinates. The standard CoolCode navigation and aggregate counter load on the public site. The browser contacts a source site only when following a link. Several documents are large PDFs. Copying uses the clipboard on request, with a text fallback.

## Expand or customize

To add a case, give a question in [web/casebook.mjs](web/casebook.mjs) the same ID as a reviewed story. Name a scene in the inline SVG in [web/index.html](web/index.html). Give three choices, the zero-based correct index, a clue and an explanation of what the sources establish. Keep source links in the atlas so both views use the same records. Test both link types and a full round.

To add a guide entry, edit `#nl-list` in [web/index.html](web/index.html). Add an article with the relevant `data-topic`, a short original research question and public HTTPS links. Match each new topic with a button in `#nl-choices`. Check every destination and adjust the guide review date, browser expectations and approved domains in the tests when the reviewed set changes. The filters and counts use the published articles. Preserve the `newfoundland` fragment for the guide.

1. Add a story to [web/atlas.json](web/atlas.json). Keep existing IDs stable. Use a lowercase hyphenated ID, two-letter region code, province or territory, place, town, title, theme, short legend and optional aliases. The start ID, search index, theme choices, story count, arrows, map buttons and comparison lists all come from this file.
2. Give each account a storySource and recordSource as separate label and HTTPS address pairs. Use extra for an optional third citation. Include PDF page numbers in labels and addresses. Record history as an array of date and detail pairs, preserving each source’s precision. Supply a question, an explanation in answer, another story ID in related, and a prompt explaining the connection. Keep the legend and the verifiable claims distinct. Revisit the original documents before changing reviewed. Update this scope note if coverage changes.
3. The marker contains four coordinates in the map’s 1000 × 840 frame. The first two position the dot. The second two position its button. Use approximate public town coordinates only. Convert longitude and latitude to Statistics Canada Lambert (EPSG:3347) with GDAL and apply the transform in [scripts/draw_map.py](scripts/draw_map.py). Check label spacing on a 320 px screen. Where a region has another marker, separate the buttons and ensure the accessible place labels are distinct.
4. Run the checks below and inspect the built site. There is no API key, remote collector or scheduled refresh. Review the versioned data and source links manually as a unit.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

The offline build validates the selection before replacing dist, renders the source list and runs the shared CoolCode navigation pass. Browser tests use the project subpath and can use an existing browser via CHROMIUM_PATH.

## Map provenance

The simplified outline uses [Natural Earth 1:50m Admin 1](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-1-states-provinces/), public domain. The static SVG includes provincial and territorial boundaries. Small islands and coastal detail are generalized. GDAL is needed only to redraw it. To reproduce this edition use the [GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson) with SHA-256 `69a0e06e640b2d505858ae1cb63034e4677f3000b35a98e16312932b98c426b9`. A newer upstream edition needs a fresh review.

```sh
python3 scripts/draw_map.py /path/to/ne_50m_admin_1_states_provinces.geojson
printf '%s\n' '-115.6 51.2' | gdaltransform -s_srs EPSG:4326 -t_srs EPSG:3347
```

## Publication

Use GitHub Pages with GitHub Actions for this project. The Pages workflow tests and publishes successful main builds. Verify the public map, the two-story link and the original sources. Follow the [CoolCode release procedure](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) for the catalogue, guide, curated source review, shared reporting IDs, repository and schedule inventory, sitemap and live checks. Keep generated dist and browser screenshots out of Git.

By Jeffrey Dyer
